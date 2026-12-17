package com.gudduprepper.app

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.view.View

/** Native decorations. Fixed drawing primitives; no remote images or animation cost. */
internal class OrbitBackdrop(private val host: MainActivity) : View(host) {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val box = RectF()
    private val orbit = RectF()
    init { importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO }
    override fun onDraw(canvas: Canvas) {
        val w = width.toFloat()
        val h = height.toFloat()
        box.set(0f,0f,w,h)
        p.shader = LinearGradient(0f,0f,w,h,intArrayOf(0xff111e40.toInt(),0xff172952.toInt(),0xff10182a.toInt()),null,Shader.TileMode.CLAMP)
        p.style = Paint.Style.FILL
        canvas.drawRoundRect(box,host.dp(26).toFloat(),host.dp(26).toFloat(),p)
        p.shader = null
        canvas.save()
        val rounded = Path()
        rounded.addRoundRect(box,host.dp(26).toFloat(),host.dp(26).toFloat(),Path.Direction.CW)
        canvas.clipPath(rounded)
        val right = w*0.81f
        val center = h*0.62f
        p.color = 0x2e7296ff
        p.strokeWidth = host.dp(1).toFloat()
        p.style = Paint.Style.STROKE
        for(i in 0..4) {
            val rx=(0.12f + 0.045f*i)*w
            val ry=(0.19f + 0.07f*i)*h
            orbit.set(right-rx,center-ry,right+rx,center+ry)
            canvas.drawArc(orbit,40f,300f,false,p)
        }
        p.color = 0x248aabff
        val step = host.dp(16).coerceAtLeast(1)
        for(x in (right-w*0.27f).toInt() until width step step) for(y in step until height step step)
            canvas.drawCircle(x.toFloat(),y.toFloat(),1f,p)
        p.style = Paint.Style.FILL
        p.color = 0xfffd6178.toInt()
        canvas.drawCircle(w*0.91f,h*0.33f,host.dp(4).toFloat(),p)
        p.color = 0xffa7bcff.toInt()
        canvas.drawCircle(w*0.85f,h*0.80f,host.dp(3).toFloat(),p)
        p.color = 0x804e77fa.toInt()
        canvas.drawRect(w*0.8f,h*0.14f,w*0.8f+host.dp(19),h*0.14f+host.dp(2),p)
        canvas.restore()
        p.style = Paint.Style.STROKE
        p.strokeWidth = host.dp(1).toFloat()
        p.color = 0xff344b7b.toInt()
        box.inset(p.strokeWidth/2,p.strokeWidth/2)
        canvas.drawRoundRect(box,host.dp(26).toFloat(),host.dp(26).toFloat(),p)
    }
}

internal class InstrumentIcon(
    private val host: MainActivity, private val name: String,
    private val color: Int = host.AURA, private val red: Boolean = false
) : View(host) {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    init { importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO }
    override fun onDraw(c: Canvas) {
        val side = minOf(width,height).toFloat()
        c.save();c.translate((width-side)/2,(height-side)/2);c.scale(side/28f,side/28f)
        p.color = color
        p.style = Paint.Style.STROKE; p.strokeWidth = 1.7f
        p.strokeCap = Paint.Cap.ROUND; p.strokeJoin = Paint.Join.ROUND
        fun line(x:Float,y:Float,x2:Float,y2:Float) = c.drawLine(x,y,x2,y2,p)
        fun trace(vararg xy: Float) {
            val path=Path();path.moveTo(xy[0],xy[1]);var i=2
            while(i<xy.size){path.lineTo(xy[i],xy[i+1]);i+=2}
            c.drawPath(path,p)
        }
        when(name) {
            "history" -> { c.drawCircle(14f,14f,8.5f,p);trace(14f,8.5f,14f,14f,17.5f,16.5f) }
            "geo" -> { c.drawCircle(14f,14f,8.5f,p);c.drawOval(10f,5.5f,18f,22.5f,p);line(6.3f,14f,21.7f,14f) }
            "politics" -> { trace(5f,10f,14f,5f,23f,10f,5f,10f);line(5f,22f,23f,22f);line(8f,13f,8f,19f);line(14f,13f,14f,19f);line(20f,13f,20f,19f) }
            "economics" -> { trace(6f,21f,6f,9f);line(6f,21f,23f,21f);trace(9f,17f,13f,12f,17f,14.5f,23f,7f);trace(19f,7f,23f,7f,23f,11f) }
            "book" -> { trace(14f,9f,9f,6.5f,5.5f,6.5f,5.5f,20f,9f,20f,14f,22f,19f,20f,22.5f,20f,22.5f,6.5f,19f,6.5f,14f,9f,14f,22f) }
            "mcq" -> { c.drawRoundRect(6f,6f,22f,22f,4f,4f,p);trace(10f,14f,13f,17f,18.5f,11f) }
            "written" -> { trace(7f,21f,8.5f,16f,19f,5.5f,22.5f,9f,12f,19.5f,7f,21f);line(16.5f,8f,20f,11.5f) }
            "case" -> { c.drawRoundRect(7f,5f,21f,23f,2f,2f,p);line(10.5f,10f,17f,10f);line(10.5f,14f,17f,14f);line(10.5f,18f,14f,18f) }
            "map" -> { c.drawCircle(14f,11f,5.5f,p);trace(9.5f,14f,14f,22f,18.5f,14f);c.drawCircle(14f,11f,1.5f,p) }
            "home" -> { trace(5.5f,13f,14f,6f,22.5f,13f);trace(8f,11.5f,8f,22f,20f,22f,20f,11.5f);line(12f,22f,12f,17f);line(16f,22f,16f,17f) }
            "review" -> { c.drawArc(6f,6f,22f,22f,38f,285f,false,p);trace(21f,9.5f,22f,15f,17f,14f);line(14f,10f,14f,14f);line(14f,14f,17f,16f) }
            "settings" -> { c.drawCircle(14f,14f,6f,p);c.drawCircle(14f,14f,2f,p);for(i in 0..7) { c.save();c.rotate(i*45f,14f,14f);line(14f,6f,14f,8f);c.restore() } }
            else -> { c.drawCircle(14f,14f,8.5f,p);trace(14f,8.5f,14f,14f,17f,15.5f) }
        }
        if(red){p.style=Paint.Style.FILL;p.color=host.ROSE;c.drawCircle(22f,6f,2f,p)}
        c.restore()
    }
}
