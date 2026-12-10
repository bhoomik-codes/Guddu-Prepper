package com.gudduprepper.app

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Bitmap
import android.graphics.RectF
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.View
import android.widget.LinearLayout

import kotlin.math.abs
import kotlin.math.min

internal fun MainActivity.maps(ch: Chapter,list: List<MapQuestion>) {
    val key = "${ch.id}:map"
    openMap(list,progress.position(key).coerceIn(0,list.lastIndex),book,key) { chapter(ch) }
}

internal fun MainActivity.openMap(
    items: List<MapQuestion>, index: Int, book: Curriculum, key: String, back: () -> Unit
) {
    val q = items[index]
    progress.position(key,index)
    frame(q.chapter,back=back)
    eyebrow(body,"MAP PRACTICE")
    val tools = row()
    body.addView(tools)
    button(tools,"${index+1} of ${items.size}",false,true) {
        if(items.size>1) jumpTo(items.size,index) { openMap(items,it,book,key,back) }
    }
    button(tools,if(progress.bookmarked(q.id)) "★ Saved" else "☆ Bookmark",false,true) {
        val value = progress.toggle(q.id)
        (tools.getChildAt(1) as android.widget.TextView).text = if(value) "★ Saved" else "☆ Bookmark"
    }
    practiceMeter(index+1,items.size)
    val modes = row()
    val view = stack(9)
    body.addView(modes)
    body.addView(view)
    val next = row()
    body.addView(next)
    button(next,"Previous",false,true) { openMap(items,index-1,book,key,back) }.isEnabled = index>0
    button(next,"Next",true,true) { openMap(items,index+1,book,key,back) }.isEnabled = index<items.lastIndex

    fun show(mode: String) {
        view.removeAllViews()
        modes.removeAllViews()
        if (q.mode != "identify") button(modes,"Locate",mode=="locate",true) { show("locate") }
        if (q.mode != "locate") button(modes,"Identify",mode=="identify",true) { show("identify") }
        button(modes,"Text",mode=="text",true) { show("text") }
        val confidence = stack(7)
        if (mode == "text") {
            val c = card(view)
            heading(c,"Recall a feature",22f)
            paragraph(c,"Name an example of ${q.category.lowercase()} associated with ${q.chapter}. The answer below is one syllabus drill.")
            lateinit var reveal: View
            reveal = button(c,"Reveal an answer",true) {
                reveal.visibility=View.GONE
                heading(c,q.name,18f)
                if(q.note.isNotBlank()) paragraph(c,q.note)
                val score = row()
                c.addView(score)
                button(score,"Missed it",false,true) { progress.record(q.id,0.0,true); score.visibility=View.GONE; refreshConfidence(confidence,q.id) }
                button(score,"Got it",true,true) { progress.record(q.id,1.0,true); score.visibility=View.GONE; refreshConfidence(confidence,q.id) }
            }
            view.addView(confidence)
            return
        }
        heading(view,if(mode=="locate") "Locate: " + q.name else "Name the marked feature",22f)
        paragraph(view,if(mode=="locate") "Tap to place a pin. Pinch or use + / − to zoom. Drag to pan when zoomed." else "Choose the name that matches the pin.")
        val zoom = row()
        view.addView(zoom)
        val picture = indiaMap
        val map = TouchMap(this,picture,book.mapWidth,book.mapHeight,q,mode=="identify")
        button(zoom,"−",false,true){map.zoom(1/1.4f)}.contentDescription="Zoom out"
        button(zoom,"+",false,true){map.zoom(1.4f)}.contentDescription="Zoom in"
        button(zoom,"Reset",false,true){map.resetZoom()}
        val usableDp = (resources.displayMetrics.widthPixels / resources.displayMetrics.density).toInt()
        val height = min(500,((usableDp-34)*book.mapHeight/book.mapWidth).toInt()).coerceAtLeast(200)
        view.addView(map,LinearLayout.LayoutParams(-1,dp(height)))
        var choice: String? = null
        var checked = false
        val choices = stack(5)
        if (mode=="identify") view.addView(choices)
        lateinit var check: android.widget.Button
        fun redrawChoices() {
            choices.removeAllViews()
            val names = (listOf(q) + book.map.filter { it.id!=q.id && it.name!=q.name }
                .sortedBy { it.category != q.category }.distinctBy { it.name }.take(3)).map { it.name }.sorted()
            names.forEach { value ->
                button(choices,(if (checked && value==q.name) "✓ " else "") + value,if(checked)value==q.name else value==choice) {
                    choice=value; redrawChoices(); check.isEnabled=true
                }.isEnabled=!checked
            }
        }
        check = button(view,"Check answer",true) {
            val correct = if(mode=="locate") map.pin?.let(q::matches)==true else choice==q.name
            checked=true
            map.reveal()
            if (mode=="identify") redrawChoices()
            progress.record(q.id, if(correct) 1.0 else 0.0)
            check.visibility=View.GONE
            val state = card(view,SURFACE2)
            heading(state,(if(correct) "Correct · " else "Review · ") + q.name,17f)
            if(q.note.isNotBlank()) paragraph(state,q.note)
            paragraph(state,"Blue marks show the reference location; a red mark is your tap.")
            button(state,"Try this again") { show(mode) }
            view.removeView(confidence)
            view.addView(confidence)
            refreshConfidence(confidence,q.id)
        }
        check.isEnabled=false
        if(mode=="identify") redrawChoices()
        map.onSelection = { check.isEnabled=true }
        view.addView(confidence)
    }
    show(if(q.mode=="identify") "identify" else "locate")
}

private class TouchMap(
    private val host: MainActivity, private val picture: Bitmap, private val logicalW: Float,
    private val logicalH: Float, private val q: MapQuestion, private val identify: Boolean
) : View(host) {
    var pin: XY? = null
        private set
    var onSelection: () -> Unit = {}
    private var checked = false
    private var zoom = 1f
    private var tx = 0f
    private var ty = 0f
    private var downX = 0f
    private var downY = 0f
    private var prevX = 0f
    private var prevY = 0f
    private var dragged = false
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val mapPaint = Paint(Paint.FILTER_BITMAP_FLAG)
    private val mapBounds = RectF(0f,0f,logicalW,logicalH)
    private val detector = ScaleGestureDetector(host,object:ScaleGestureDetector.SimpleOnScaleGestureListener(){
        override fun onScale(d: ScaleGestureDetector): Boolean { applyZoom(d.scaleFactor,d.focusX,d.focusY); return true }
    })
    init {
        setBackgroundColor(Color.WHITE)
        isFocusable = true
        contentDescription = if (identify) "India map with reference marker. Text practice available." else "India map for pin placement. Text practice available."
    }
    private val base: Float get() = min(width/logicalW,height/logicalH).coerceAtLeast(.01f)
    private val scale: Float get() = base*zoom
    private val left: Float get() = (width-logicalW*scale)/2f + tx
    private val top: Float get() = (height-logicalH*scale)/2f + ty
    fun zoom(by: Float) = applyZoom(by,width/2f,height/2f)
    private fun applyZoom(by: Float,x: Float,y: Float) {
        val pointX=(x-left)/scale; val pointY=(y-top)/scale
        zoom=(zoom*by).coerceIn(1f,7f)
        tx=x-pointX*scale-(width-logicalW*scale)/2f
        ty=y-pointY*scale-(height-logicalH*scale)/2f
        constrain(); invalidate()
    }
    fun resetZoom(){ zoom=1f; tx=0f; ty=0f; invalidate() }
    fun reveal(){ checked=true; invalidate() }
    private fun constrain(){
        val maxX=((logicalW*scale-width)/2f).coerceAtLeast(0f)
        val maxY=((logicalH*scale-height)/2f).coerceAtLeast(0f)
        tx=tx.coerceIn(-maxX,maxX)
        ty=ty.coerceIn(-maxY,maxY)
    }
    override fun onDraw(c:Canvas) {
        c.save()
        c.translate(left,top)
        c.scale(scale,scale)
        c.drawBitmap(picture,null,mapBounds,mapPaint)
        if(checked) q.regions.forEach { poly ->
            val path = Path()
            poly.forEachIndexed { i,p -> if(i==0)path.moveTo(p.x,p.y) else path.lineTo(p.x,p.y) }
            path.close()
            paint.color=0x66547df1
            c.drawPath(path,paint)
        }
        val targets = if(checked) q.targets else if(identify)q.targets.take(1) else emptyList()
        targets.forEach { marker(c,it,Color.rgb(29,71,199)) }
        pin?.let { marker(c,it,Color.rgb(171,33,59)) }
        c.restore()
    }
    private fun marker(c:Canvas,p:XY,color:Int){
        val radius = host.dp(6)/scale
        paint.color=Color.WHITE; c.drawCircle(p.x,p.y,radius+host.dp(2)/scale,paint)
        paint.color=color; c.drawCircle(p.x,p.y,radius,paint)
    }
    override fun onTouchEvent(event:MotionEvent):Boolean {
        detector.onTouchEvent(event)
        when(event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                downX=event.x; prevX=event.x; downY=event.y; prevY=event.y; dragged=false
                if(zoom>1f) parent.requestDisallowInterceptTouchEvent(true)
            }
            MotionEvent.ACTION_POINTER_DOWN -> { dragged=true; parent.requestDisallowInterceptTouchEvent(true) }
            MotionEvent.ACTION_MOVE -> {
                if(!detector.isInProgress && event.pointerCount==1) {
                    if(abs(event.x-downX)>host.dp(6)||abs(event.y-downY)>host.dp(6))dragged=true
                    if(dragged&&zoom>1f){ tx+=event.x-prevX;ty+=event.y-prevY;constrain();invalidate() }
                    prevX=event.x; prevY=event.y
                }
            }
            MotionEvent.ACTION_POINTER_UP -> {
                val i=if(event.actionIndex==0)1 else 0
                prevX=event.getX(i); prevY=event.getY(i)
            }
            MotionEvent.ACTION_UP -> {
                parent.requestDisallowInterceptTouchEvent(false)
                if(!dragged && !identify && !checked) {
                    val point=XY((event.x-left)/scale,(event.y-top)/scale)
                    if(point.x in 0f..logicalW && point.y in 0f..logicalH) {
                        pin=point; onSelection(); invalidate(); performClick()
                    }
                }
            }
            MotionEvent.ACTION_CANCEL -> parent.requestDisallowInterceptTouchEvent(false)
        }
        return true
    }
    override fun performClick():Boolean { super.performClick();return true }
}
