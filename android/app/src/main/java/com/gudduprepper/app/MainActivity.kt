package com.gudduprepper.app

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject

private const val EXPORT_BACKUP = 12
private const val IMPORT_BACKUP = 13
internal val PAPER = Color.rgb(13,19,37)
internal val INK = Color.rgb(239,244,255)
internal val MUTED = Color.rgb(172,186,212)
internal val BLUE = Color.rgb(55,91,226)
internal val AURA = Color.rgb(155,179,255)
internal val ROSE = Color.rgb(255,109,129)
internal val SURFACE = Color.rgb(22,32,56)
internal val SURFACE2 = Color.rgb(29,44,74)
internal val BORDER = Color.rgb(56,74,112)
internal val RED_PANEL = Color.rgb(61,30,54)

class MainActivity : Activity() {
    internal val indiaMap by lazy { requireNotNull(assets.open("india-map.png").use { android.graphics.BitmapFactory.decodeStream(it) }) }
    internal lateinit var book: Curriculum
    internal lateinit var progress: Progress
    internal lateinit var root: LinearLayout
    internal lateinit var body: LinearLayout
    internal lateinit var scroller: ScrollView
    private var backAction: (() -> Unit)? = null
    private var subject: String? = null
    internal var board = true
        private set

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false)
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = 0
        val prefs = getSharedPreferences("guddu", MODE_PRIVATE)
        board = prefs.getBoolean("board", true)
        progress = Progress(prefs)
        // Show immediately while the bundled bank is decoded off the UI thread.
        frame(null)
        heading(body, "Guddu Prepper")
        paragraph(body, "Opening your offline study kit…")
        Thread {
            val loaded = runCatching { Curriculum(assets) }
            runOnUiThread {
                if (!isFinishing && !isDestroyed) loaded.fold(
                    { book = it; home() },
                    { frame(null); heading(body, "Study files unavailable"); paragraph(body, "Reinstall the official APK from GitHub Releases.") }
                )
            }
        }.start()
    }

    @Deprecated("Native back navigation for activities on supported Android versions")
    override fun onBackPressed() { backAction?.invoke() ?: super.onBackPressed() }

    internal fun dp(n: Int): Int = (n * resources.displayMetrics.density + 0.5f).toInt()
    internal fun panel(bg: Int = SURFACE, radius: Int = 18, stroke: Int? = null): GradientDrawable =
        GradientDrawable().apply { setColor(bg); cornerRadius = dp(radius).toFloat(); stroke?.let { setStroke(dp(1), it) } }
    internal fun stack(gap: Int = 0): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        if (gap > 0) { val d = GradientDrawable(); d.setSize(1, dp(gap)); d.setColor(Color.TRANSPARENT); dividerDrawable = d; showDividers = 2 }
    }
    internal fun row() = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
    internal fun label(text: String, size: Float = 16f, color: Int = INK, bold: Boolean = false) = TextView(this).apply {
        this.text = text; textSize = size; setTextColor(color)
        if (bold) typeface = Typeface.create("sans-serif", Typeface.BOLD)
        setLineSpacing(dp(3).toFloat(), 1f)
    }
    internal fun heading(to: LinearLayout, text: String, size: Float = 24f) { to.addView(label(text,size,INK,true)) }
    internal fun eyebrow(to: LinearLayout, text: String) = to.addView(label(text, 11f, AURA, true).apply { letterSpacing = .13f })
    internal fun paragraph(to: LinearLayout, text: String, color: Int = MUTED) { to.addView(label(text,16f,color)) }
    internal fun card(to: LinearLayout, tint: Int = SURFACE): LinearLayout = stack(10).apply {
        background = panel(tint,20,BORDER)
        setPadding(dp(16), dp(15), dp(16), dp(15))
        to.addView(this, LinearLayout.LayoutParams(-1,-2))
    }
    internal fun button(to: LinearLayout, title: String, primary: Boolean = false, weighted: Boolean = false, action: () -> Unit): Button {
        val color = if (primary) BLUE else SURFACE2
        return Button(this).apply {
            text = title
            isAllCaps = false
            textSize = 15f
            gravity = Gravity.CENTER
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            minHeight = dp(48)
            minWidth = dp(48)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            setTextColor(ColorStateList(arrayOf(intArrayOf(-android.R.attr.state_enabled), intArrayOf()), intArrayOf(if (primary) Color.rgb(204,216,253) else MUTED, INK)))
            background = RippleDrawable(ColorStateList.valueOf(0x40aabcff), panel(color,14,if(primary) null else BORDER), null)
            setOnClickListener { action() }
            to.addView(this, if (weighted) LinearLayout.LayoutParams(0,-2,1f).apply { marginEnd = dp(6) } else LinearLayout.LayoutParams(-1,-2))
        }
    }
    internal fun frame(title: String?, showBack: Boolean = true, back: (() -> Unit)? = null) {
        backAction = back
        root = stack().apply { setBackgroundColor(PAPER) }
        setContentView(root)
        root.setOnApplyWindowInsetsListener { v, insets ->
            if (Build.VERSION.SDK_INT >= 30) {
                val i = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                v.setPadding(i.left, i.top, i.right, maxOf(i.bottom,insets.getInsets(WindowInsets.Type.ime()).bottom))
            } else {
                @Suppress("DEPRECATION")
                v.setPadding(insets.systemWindowInsetLeft,0,insets.systemWindowInsetRight,0)
            }
            insets
        }
        root.requestApplyInsets()
        if (title != null) {
            val bar = row().apply { setPadding(dp(14), dp(6), dp(14), dp(4)) }
            if (showBack && back != null) {
                val hit = label("‹",32f,AURA,true).apply {
                    gravity = Gravity.CENTER
                    contentDescription = "Back"
                    isFocusable = true
                    background = RippleDrawable(ColorStateList.valueOf(0x40aabcff), panel(SURFACE2,14,BORDER), null)
                    setOnClickListener { back() }
                }
                bar.addView(hit, LinearLayout.LayoutParams(dp(48),dp(48)).apply { marginEnd = dp(11) })
            }
            val titleBox = stack(1)
            titleBox.addView(label("GUDDU PREPPER",10f,AURA,true).apply { letterSpacing = .12f })
            titleBox.addView(label(title,18f,INK,true))
            bar.addView(titleBox, LinearLayout.LayoutParams(0,-2,1f))
            root.addView(bar)
        }
        scroller = ScrollView(this).apply { isFillViewport = true; clipToPadding = false }
        body = stack(13).apply { setPadding(dp(18), dp(12), dp(18), dp(26)) }
        scroller.addView(body)
        root.addView(scroller, LinearLayout.LayoutParams(-1,0,1f))
    }

    private fun setBoard(value: Boolean) {
        board = value
        getSharedPreferences("guddu",MODE_PRIVATE).edit().putBoolean("board",value).apply()
    }
    private fun scopeRail(to: LinearLayout, refresh: () -> Unit) {
        val buttons = row().apply { background = panel(SURFACE,16,BORDER); setPadding(dp(5),dp(5),0,dp(5)) }
        to.addView(buttons)
        button(buttons,"Board prep",board,true) { setBoard(true); refresh() }
        button(buttons,"All syllabus",!board,true) { setBoard(false); refresh() }
    }
    internal fun home() {
        frame(null)
        val masthead = row()
        val icon = ImageView(this).apply { setImageResource(R.drawable.guddu_icon); contentDescription = null }
        masthead.addView(icon,LinearLayout.LayoutParams(dp(47),dp(47)).apply { marginEnd = dp(10) })
        masthead.addView(stack(1).apply {
            addView(label("Guddu Prepper",20f,INK,true))
            addView(label("CLASS X / SOCIAL SCIENCE",10f,AURA,true).apply { letterSpacing=.11f })
        },LinearLayout.LayoutParams(0,-2,1f))
        masthead.addView(statusTag("OFFLINE"),LinearLayout.LayoutParams(-2,-2))
        body.addView(masthead)
        val hero = FrameLayout(this)
        hero.addView(OrbitBackdrop(this),FrameLayout.LayoutParams(-1,-1))
        val copy = stack(9).apply { setPadding(dp(19),dp(19),dp(15),dp(19)) }
        hero.addView(copy,FrameLayout.LayoutParams(-1,-2))
        eyebrow(copy,"YOUR STUDY SPACE")
        heading(copy,"Ready, Guddu?",32f)
        paragraph(copy,"One chapter at a time.")
        val stats = row()
        stats.addView(stat("${book.chapters.size}","CHAPTERS"),LinearLayout.LayoutParams(-2,-2).apply { marginEnd = dp(24) })
        stats.addView(stat(java.text.NumberFormat.getIntegerInstance().format(book.questionCount),"PRACTICE ITEMS"))
        copy.addView(stats)
        body.addView(hero,LinearLayout.LayoutParams(-1,-2))
        scopeRail(body, ::home)
        eyebrow(body,"01 / STUDY PATHS")
        heading(body,"Choose a discipline",23f)
        book.subjects.chunked(2).forEachIndexed { rowIndex, names ->
            val grid = row().apply { gravity = Gravity.TOP }
            names.forEachIndexed { column,name ->
                val i = rowIndex*2 + column
                val iconNames = listOf("history","geo","politics","economics")
                val btn = stack(7).apply {
                    background = tileBackground()
                    setPadding(dp(13),dp(12),dp(12),dp(12))
                    minimumHeight = dp(122)
                    isFocusable=true
                    setOnClickListener { subject=name; chapterList() }
                }
                btn.addView(iconBadge(iconNames[i], i==2))
                btn.addView(label(name,16f,INK,true))
                val total=book.chapters.count { it.subject==name && (!board || it.topics.any(Topic::inBoard)) }
                btn.addView(label("$total chapters",12f,MUTED))
                grid.addView(btn,LinearLayout.LayoutParams(0,-2,1f).apply { if(column==0) marginEnd=dp(10) })
            }
            body.addView(grid)
        }
        eyebrow(body,"MORE SUBJECTS")
        paragraph(body,"Mathematics, Science and English are locked.")
        dock("Study")
    }
    private fun stat(value:String, title:String) = stack(1).apply {
        addView(label(value,19f,INK,true))
        addView(label(title,9f,AURA,true).apply { letterSpacing=.1f })
    }
    private fun statusTag(text:String) = label("●  $text",9f,ROSE,true).apply {
        letterSpacing=.1f
        setPadding(dp(8),dp(6),dp(8),dp(6))
        background=panel(RED_PANEL,9,Color.rgb(117,62,88))
    }
    private fun dock(selected:String) {
        val bar = row().apply {
            background=panel(Color.rgb(17,26,47),20,BORDER)
            setPadding(dp(5),dp(5),dp(5),dp(5))
        }
        root.addView(bar,LinearLayout.LayoutParams(-1,-2).apply { setMargins(dp(13),dp(4),dp(13),dp(8)) })
        listOf(Triple("Study","home",::home),Triple("Review","review",::review),Triple("Settings","settings",::settings)).forEach { (title,icon,action) ->
            val current = title==selected
            val nav = stack(2).apply {
                gravity=Gravity.CENTER_HORIZONTAL
                minimumHeight=dp(50)
                setPadding(dp(4),dp(3),dp(4),dp(3))
                isFocusable=true
                background=if(current) tileBackground(SURFACE2) else RippleDrawable(ColorStateList.valueOf(0x40aabcff),panel(Color.TRANSPARENT,14),null)
                isSelected=current
                contentDescription= if(current) "$title, selected" else title
                setOnClickListener { if(!current)action() }
            }
            nav.addView(InstrumentIcon(this,icon,if(current) AURA else MUTED),LinearLayout.LayoutParams(dp(25),dp(25)))
            nav.addView(label(title,11f,if(current) INK else MUTED,true))
            bar.addView(nav,LinearLayout.LayoutParams(0,-2,1f))
        }
    }
    internal fun iconBadge(icon: String, red:Boolean=false): FrameLayout = FrameLayout(this).apply {
        layoutParams=LinearLayout.LayoutParams(dp(35),dp(35))
        background=panel(if(red) RED_PANEL else SURFACE2,10)
        addView(InstrumentIcon(this@MainActivity,icon,if(red) ROSE else AURA,red),
            FrameLayout.LayoutParams(dp(26),dp(26),Gravity.CENTER))
    }
    private fun tileBackground(color:Int=SURFACE) = RippleDrawable(ColorStateList.valueOf(0x40aabcff),panel(color,18,BORDER),null)
    private fun practiceTile(icon:String,title:String,desc:String,red:Boolean=false,action:()->Unit) {
        val item=row().apply {
            background=tileBackground()
            isFocusable=true
            setPadding(dp(12),dp(10),dp(12),dp(10))
            minimumHeight=dp(63)
            setOnClickListener { action() }
        }
        val badge=iconBadge(icon,red)
        item.addView(badge,LinearLayout.LayoutParams(dp(35),dp(35)).apply { marginEnd=dp(10) })
        item.addView(stack(1).apply {
            addView(label(title,16f,INK,true))
            addView(label(desc,12f,MUTED))
        },LinearLayout.LayoutParams(0,-2,1f))
        item.addView(label("›",26f,if(red) ROSE else AURA,true))
        body.addView(item,LinearLayout.LayoutParams(-1,-2))
    }
    private fun chapterList() {
        val current = subject ?: return home()
        frame(current, back=::home)
        scopeRail(body, ::chapterList)
        val match = stack(9)
        val input = EditText(this).apply {
            setSingleLine(true)
            hint = "Find a chapter or topic"
            setTextColor(INK)
            setHintTextColor(MUTED)
            textSize = 16f
            background = panel(SURFACE2,15,BORDER)
            setPadding(dp(13),dp(11),dp(13),dp(11))
        }
        body.addView(input)
        body.addView(match)
        val chapters = book.chapters.filter { it.subject == current && (!board || it.topics.any(Topic::inBoard) || book.map.any { m -> m.chapter == it.title }) }
        fun results(term: String) {
            match.removeAllViews()
            val found = chapters.filter { it.title.contains(term,true) || it.topics.any { t -> t.title.contains(term,true) && (!board || t.inBoard()) } }
            found.forEach { ch ->
                val visible = ch.topics.filter { !board || it.inBoard() }
                val scope = when {
                    visible.any { "theory" in it.scopes } -> "Board theory"
                    visible.any { "map" in it.scopes } -> "Board map"
                    visible.any { "project" in it.scopes } -> "Project work"
                    else -> "Periodic assessment"
                }
                val tile = card(match)
                heading(tile,ch.title,19f)
                paragraph(tile,"${visible.size} topics · $scope")
                button(tile,"Open chapter") { input.clearFocus(); chapter(ch) }
            }
            if (found.isEmpty()) paragraph(match,"No matching topics.")
        }
        input.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = results(s?.toString()?.trim().orEmpty())
            override fun afterTextChanged(s: Editable?) = Unit
        })
        results("")
    }

    internal fun chapter(ch: Chapter, selectedTopic: String? = null) {
        frame(ch.subject, back=if (selectedTopic == null) ::chapterList else ({ chapter(ch) }))
        val intro = card(body,SURFACE2)
        eyebrow(intro,if (board) "BOARD PREP" else "ALL SYLLABUS")
        heading(intro,ch.title,27f)
        val topic = selectedTopic?.let(ch::topic)
        if (topic != null) paragraph(intro,topic.title)
        val visibleTopics = ch.topics.filter { !board || it.inBoard() }.filter { topic == null || it.id == topic.id }
        val kinds = listOf("objective" to "MCQs and objective", "written" to "Notebook answers", "case" to "Case studies", "date" to "Date flashcards")
        if (topic == null && visibleTopics.size > 1) {
            button(body,"Practice one topic") {
                val titles = visibleTopics.map(Topic::title).toTypedArray()
                AlertDialog.Builder(this).setTitle("Choose a topic").setItems(titles) { _, i -> chapter(ch,visibleTopics[i].id) }.show()
            }
        }
        if (visibleTopics.isNotEmpty()) practiceTile("book","Read lessons and recall","${visibleTopics.size} micro topics") { lesson(ch,visibleTopics,0,selectedTopic) }
        val availableMap = book.map.filter { it.chapter == ch.title }
        kinds.forEach { (kind,title) ->
            val items = ch.questionList(kind,board,selectedTopic)
            val icon = mapOf("objective" to "mcq","written" to "written","case" to "case","date" to "history").getValue(kind)
            if (items.isNotEmpty()) practiceTile(icon,title,"${items.size} available",kind=="written") {
                startPractice(ch,items,title,"${ch.id}:$kind:$board:$selectedTopic",back = { chapter(ch,selectedTopic) })
            }
        }
        if (availableMap.isNotEmpty() && topic == null) practiceTile("map","Map drills","${availableMap.size} locations",true) { maps(ch,availableMap) }
        if (visibleTopics.isEmpty() && availableMap.isEmpty()) paragraph(body,"This chapter is outside the selected scope.")
    }
    private fun lesson(ch: Chapter, list: List<Topic>, n: Int, selected: String?) {
        val t = list[n]
        frame(ch.title) { chapter(ch,selected) }
        eyebrow(body,"TOPIC ${n+1} / ${list.size}")
        heading(body,t.title)
        paragraph(body,t.scopes.joinToString(" · ") { scope ->
            mapOf("theory" to "Board theory","map" to "Board map","periodic" to "Periodic assessment","project" to "Project work")[scope] ?: scope
        })
        card(body).also { paragraph(it,t.lesson,INK) }
        val recall = card(body,SURFACE2)
        eyebrow(recall,"ACTIVE RECALL")
        heading(recall,t.recall.text("prompt"),18f)
        button(recall,"Reveal answer") { paragraph(recall,t.recall.text("answer"),INK); recall.getChildAt(2).visibility=View.GONE }
        val controls = row()
        body.addView(controls)
        button(controls,"Previous",false,true) { lesson(ch,list,n-1,selected) }.isEnabled = n>0
        button(controls,"Next",true,true) { lesson(ch,list,n+1,selected) }.isEnabled = n+1<list.size
    }
    private fun review() {
        frame("Review",showBack=false,back=::home)
        val attempted = progress.attempts()
        val now = System.currentTimeMillis()
        val due = attempted.filter { it.getLong("due") <= now }.map { it.text("id") }.toSet()
        val all = book.chapters.flatMap { c -> c.items.map { c to it } }
        val mapItems = book.map.filter { progress.bookmarked(it.id) || it.id in due }
        val list = all.filter { (_, it) -> progress.bookmarked(it.text("id")) || it.text("id") in due }
        val summary=card(body,SURFACE2)
        eyebrow(summary,"RECALL LOOP")
        heading(summary,"Keep what you learn",27f)
        paragraph(summary,"${attempted.size} attempted · ${due.size} due for review")
        if (list.isEmpty() && mapItems.isEmpty()) paragraph(body,"Save any question with Bookmark, or come back when a review is due.")
        list.take(150).forEach { (ch,q) ->
            val c = card(body)
            eyebrow(c,ch.title)
            paragraph(c,q.text("prompt"),INK)
            button(c,if (q.text("id") in due) "Review now" else "Open bookmark") {
                startPractice(ch,listOf(q),"Review","review:${q.text("id")}",back = ::review)
            }
        }
        mapItems.take(150).forEach { q ->
            button(body,"Map · ${q.name}") { openMap(listOf(q),0,book, "map-review", ::review) }
        }
        if (list.size > 150 || mapItems.size > 150) paragraph(body,"Showing up to 150 from each review list.")
        dock("Review")
    }

    private fun settings() {
        frame("Settings",showBack=false,back=::home)
        heading(body,"Yours, even offline")
        paragraph(body,"Practice data is stored on this device. No account, network permission or syncing. To move progress between the website and this app, export a backup and import the file on the other side.")
        button(body,"Export progress") {
            startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE)
                .putExtra(Intent.EXTRA_TITLE,"Guddu-Prepper-progress.json"),EXPORT_BACKUP)
        }
        button(body,"Import progress") {
            startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE),IMPORT_BACKUP)
        }
        button(body,"CBSE syllabus and source notes") {
            runCatching { startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/bhoomik-codes/Guddu-Prepper/blob/main/docs/PRD.md"))) }
                .onFailure { Toast.makeText(this,"No browser available.",Toast.LENGTH_SHORT).show() }
        }
        paragraph(body,"CBSE Class 10 Social Science · 2026–27")
        dock("Settings")
    }
    @Deprecated("Simple native Storage Access Framework flow")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode,resultCode,data)
        if (resultCode != RESULT_OK || requestCode !in listOf(EXPORT_BACKUP,IMPORT_BACKUP)) return
        val uri = data?.data ?: return
        val result = runCatching {
            if (requestCode == EXPORT_BACKUP) requireNotNull(contentResolver.openOutputStream(uri)).bufferedWriter().use { it.write(progress.export()) }
            else requireNotNull(contentResolver.openInputStream(uri)).use { stream ->
                val bytes = java.io.ByteArrayOutputStream()
                val chunk = ByteArray(8192)
                while (true) {
                    val count = stream.read(chunk)
                    if (count < 0) break
                    require(bytes.size() + count <= 4 * 1024 * 1024)
                    bytes.write(chunk,0,count)
                }
                progress.merge(bytes.toString(Charsets.UTF_8.name()))
            }
        }
        val message = if (result.isFailure) "Could not read or save that backup." else if (requestCode == EXPORT_BACKUP) "Progress backup saved" else "Progress imported"
        Toast.makeText(this,message,Toast.LENGTH_LONG).show()
    }
}
