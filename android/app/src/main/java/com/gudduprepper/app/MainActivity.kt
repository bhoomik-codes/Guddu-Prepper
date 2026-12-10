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
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject

private const val EXPORT_BACKUP = 12
private const val IMPORT_BACKUP = 13
internal val PAPER = Color.rgb(244,245,235)
internal val INK = Color.rgb(26,44,37)
internal val MUTED = Color.rgb(73,91,81)
internal val PINE = Color.rgb(33,78,60)
internal val MINT = Color.rgb(229,240,218)
internal val LIME = Color.rgb(211,239,163)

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
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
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
    internal fun panel(bg: Int = Color.WHITE, radius: Int = 18, stroke: Int? = null): GradientDrawable =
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
    internal fun eyebrow(to: LinearLayout, text: String) = to.addView(label(text, 12f, PINE, true).apply { letterSpacing = .13f })
    internal fun paragraph(to: LinearLayout, text: String, color: Int = MUTED) { to.addView(label(text,16f,color)) }
    internal fun card(to: LinearLayout, tint: Int = Color.WHITE): LinearLayout = stack(9).apply {
        background = panel(tint)
        setPadding(dp(16), dp(15), dp(16), dp(15))
        to.addView(this, LinearLayout.LayoutParams(-1,-2))
    }
    internal fun button(to: LinearLayout, title: String, primary: Boolean = false, weighted: Boolean = false, action: () -> Unit): Button {
        val color = if (primary) PINE else Color.WHITE
        return Button(this).apply {
            text = title
            isAllCaps = false
            textSize = 15f
            gravity = Gravity.CENTER
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            minHeight = dp(48)
            minWidth = dp(48)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            setTextColor(ColorStateList(arrayOf(intArrayOf(-android.R.attr.state_enabled), intArrayOf()), intArrayOf(if (primary) LIME else MUTED, if (primary) Color.WHITE else INK)))
            background = RippleDrawable(ColorStateList.valueOf(0x28398361), panel(color,14), null)
            setOnClickListener { action() }
            to.addView(this, if (weighted) LinearLayout.LayoutParams(0,-2,1f).apply { marginEnd = dp(6) } else LinearLayout.LayoutParams(-1,-2))
        }
    }
    internal fun frame(title: String?, back: (() -> Unit)? = null) {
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
            if (back != null) {
                val hit = label("‹",36f,PINE,true).apply {
                    gravity = Gravity.CENTER
                    contentDescription = "Back"
                    isFocusable = true
                    background = RippleDrawable(ColorStateList.valueOf(0x28398361), panel(MINT), null)
                    setOnClickListener { back() }
                }
                bar.addView(hit, LinearLayout.LayoutParams(dp(48),dp(48)).apply { marginEnd = dp(11) })
            }
            bar.addView(label(title,17f,INK,true), LinearLayout.LayoutParams(0,-2,1f))
            root.addView(bar)
        }
        scroller = ScrollView(this).apply { isFillViewport = true; clipToPadding = false }
        body = stack(11).apply { setPadding(dp(17), dp(12), dp(17), dp(24)) }
        scroller.addView(body)
        root.addView(scroller, LinearLayout.LayoutParams(-1,0,1f))
    }

    private fun setBoard(value: Boolean) {
        board = value
        getSharedPreferences("guddu",MODE_PRIVATE).edit().putBoolean("board",value).apply()
    }
    private fun scopeRail(to: LinearLayout, refresh: () -> Unit) {
        val buttons = row()
        to.addView(buttons)
        button(buttons,"Board prep",board,true) { setBoard(true); refresh() }
        button(buttons,"All syllabus",!board,true) { setBoard(false); refresh() }
    }
    internal fun home() {
        frame(null)
        val hero = card(body,PINE)
        val title = row()
        val icon = ImageView(this).apply { setImageResource(com.gudduprepper.app.R.drawable.guddu_icon); contentDescription = null }
        title.addView(icon,LinearLayout.LayoutParams(dp(57),dp(57)).apply{ marginEnd = dp(12) })
        title.addView(label("Guddu\nPrepper",27f,Color.WHITE,true))
        hero.addView(title)
        hero.addView(label("CLASS 10  /  SOCIAL SCIENCE",12f,LIME,true).apply{ letterSpacing = .12f })
        hero.addView(label("Pick a chapter. Practice until it sticks.",17f,Color.WHITE))
        scopeRail(body, ::home)
        eyebrow(body,"STUDY PATHS")
        book.subjects.forEachIndexed { i, name ->
            button(body,String.format("%02d   ·   %s",i + 1,name)) { subject = name; chapterList() }.gravity = Gravity.START or Gravity.CENTER_VERTICAL
        }
        val quick = row()
        body.addView(quick)
        button(quick,"Review",false,true) { review() }
        button(quick,"Settings",false,true) { settings() }
        paragraph(body,"${book.chapters.size} chapters  ·  ${book.questionCount} practice items  ·  works offline")
        eyebrow(body,"OTHER SUBJECTS")
        paragraph(body,"Mathematics, Science and English are locked.")
    }
    private fun chapterList() {
        val current = subject ?: return home()
        frame(current, ::home)
        scopeRail(body, ::chapterList)
        val match = stack(9)
        val input = EditText(this).apply {
            setSingleLine(true)
            hint = "Find a chapter or topic"
            setTextColor(INK)
            setHintTextColor(MUTED)
            textSize = 16f
            background = panel(Color.WHITE)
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
        frame(ch.subject, if (selectedTopic == null) ::chapterList else ({ chapter(ch) }))
        eyebrow(body,if (board) "BOARD PREP" else "ALL SYLLABUS")
        heading(body,ch.title,27f)
        val topic = selectedTopic?.let(ch::topic)
        if (topic != null) paragraph(body,topic.title)
        val visibleTopics = ch.topics.filter { !board || it.inBoard() }.filter { topic == null || it.id == topic.id }
        val kinds = listOf("objective" to "MCQs and objective", "written" to "Notebook answers", "case" to "Case studies", "date" to "Date flashcards")
        if (topic == null && visibleTopics.size > 1) {
            button(body,"Practice one topic") {
                val titles = visibleTopics.map(Topic::title).toTypedArray()
                AlertDialog.Builder(this).setTitle("Choose a topic").setItems(titles) { _, i -> chapter(ch,visibleTopics[i].id) }.show()
            }
        }
        if (visibleTopics.isNotEmpty()) button(body,"Read lessons and recall · ${visibleTopics.size}") { lesson(ch,visibleTopics,0,selectedTopic) }
        val availableMap = book.map.filter { it.chapter == ch.title }
        kinds.forEach { (kind,title) ->
            val items = ch.questionList(kind,board,selectedTopic)
            if (items.isNotEmpty()) button(body,"$title · ${items.size}") {
                startPractice(ch,items,title,"${ch.id}:$kind:$board:$selectedTopic",back = { chapter(ch,selectedTopic) })
            }
        }
        if (availableMap.isNotEmpty() && topic == null) button(body,"Map drills · ${availableMap.size}") { maps(ch,availableMap) }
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
        val recall = card(body,MINT)
        eyebrow(recall,"ACTIVE RECALL")
        heading(recall,t.recall.text("prompt"),18f)
        button(recall,"Reveal answer") { paragraph(recall,t.recall.text("answer"),INK); recall.getChildAt(2).visibility=View.GONE }
        val controls = row()
        body.addView(controls)
        button(controls,"Previous",false,true) { lesson(ch,list,n-1,selected) }.isEnabled = n>0
        button(controls,"Next",true,true) { lesson(ch,list,n+1,selected) }.isEnabled = n+1<list.size
    }
    private fun review() {
        frame("Review", ::home)
        val attempted = progress.attempts()
        val now = System.currentTimeMillis()
        val due = attempted.filter { it.getLong("due") <= now }.map { it.text("id") }.toSet()
        val all = book.chapters.flatMap { c -> c.items.map { c to it } }
        val mapItems = book.map.filter { progress.bookmarked(it.id) || it.id in due }
        val list = all.filter { (_, it) -> progress.bookmarked(it.text("id")) || it.text("id") in due }
        heading(body,"Pick up where you left off")
        paragraph(body,"${attempted.size} attempted · ${due.size} due for review")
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
    }

    private fun settings() {
        frame("Settings", ::home)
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
