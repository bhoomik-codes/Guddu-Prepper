package com.gudduprepper.app

import android.animation.ValueAnimator
import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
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
import android.view.ContextThemeWrapper
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.view.animation.DecelerateInterpolator
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.RelativeLayout
import android.widget.Switch
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject

private const val EXPORT_BACKUP = 12
private const val IMPORT_BACKUP = 13
private data class StudyPalette(
    val paper: Int, val ink: Int, val muted: Int, val blue: Int, val aura: Int, val rose: Int,
    val surface: Int, val surface2: Int, val border: Int, val redPanel: Int,
    val heroStart: Int, val heroEnd: Int, val dock: Int, val ripple: Int
)
private val DARK = StudyPalette(
    0xff0d1325.toInt(), 0xffeff4ff.toInt(), 0xffacbad4.toInt(), 0xff3556cf.toInt(),
    0xff9bb3ff.toInt(), 0xffff879b.toInt(), 0xff162038.toInt(), 0xff1d2c4a.toInt(),
    0xff465781.toInt(), 0xff3d1e36.toInt(), 0xff182753.toInt(), 0xff13213e.toInt(),
    0xff111a2f.toInt(), 0x40aabcff
)
private val LIGHT = StudyPalette(
    0xfff3f6ff.toInt(), 0xff152344.toInt(), 0xff475574.toInt(), 0xff304bb8.toInt(),
    0xff2c469e.toInt(), 0xffa3264d.toInt(), 0xffffffff.toInt(), 0xffe5edff.toInt(),
    0xffa0afd0.toInt(), 0xffffe8ee.toInt(), 0xffdfe8ff.toInt(), 0xffeff5ff.toInt(),
    0xfff9fbff.toInt(), 0x2a2c469e
)
private enum class ThemeChoice(val title: String) { SYSTEM("System"), LIGHT("Light"), DARK("Dark") }

class MainActivity : Activity() {
    private val prefs by lazy { getSharedPreferences("guddu", MODE_PRIVATE) }
    private var choice = ThemeChoice.SYSTEM
    private var animationsOn = true
    private val isDark get() = when (choice) {
        ThemeChoice.LIGHT -> false
        ThemeChoice.DARK -> true
        ThemeChoice.SYSTEM -> resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    }
    private val palette get() = if (isDark) DARK else LIGHT
    internal val PAPER get() = palette.paper
    internal val INK get() = palette.ink
    internal val MUTED get() = palette.muted
    internal val BLUE get() = palette.blue
    internal val AURA get() = palette.aura
    internal val ROSE get() = palette.rose
    internal val SURFACE get() = palette.surface
    internal val SURFACE2 get() = palette.surface2
    internal val BORDER get() = palette.border
    internal val RED_PANEL get() = palette.redPanel
    internal fun themedContext() = ContextThemeWrapper(this,if (isDark) R.style.GudduTheme else R.style.GudduLightTheme)
    internal fun selectionColors() = ColorStateList(
        arrayOf(intArrayOf(android.R.attr.state_checked),intArrayOf()), intArrayOf(AURA,MUTED)
    )
    private var dockPage = "Study"
    internal val indiaMap by lazy { requireNotNull(assets.open("india-map.png").use { android.graphics.BitmapFactory.decodeStream(it) }) }
    internal lateinit var book: Curriculum
    internal lateinit var progress: Progress
    private lateinit var root: RelativeLayout
    private lateinit var headerSlot: FrameLayout
    private lateinit var dockSlot: FrameLayout
    internal lateinit var body: LinearLayout
    internal lateinit var scroller: ScrollView
    private var backAction: (() -> Unit)? = null
    private var subject: String? = null
    private var previousDockIndex: Int? = null
    internal var board = true
        private set

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = 0
        choice = ThemeChoice.entries.firstOrNull { it.name == prefs.getString("uiTheme","SYSTEM") } ?: ThemeChoice.SYSTEM
        animationsOn = prefs.getBoolean("uiAnimations",true)
        syncSystemBars()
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
                    { loadedBook ->
                        book = loadedBook
                        when (savedInstanceState?.getString("dockPage")) {
                            "Settings" -> settings()
                            "Review" -> review()
                            else -> home()
                        }
                    },
                    { frame(null); heading(body, "Study files unavailable"); paragraph(body, "Reinstall the official APK from GitHub Releases.") }
                )
            }
        }.start()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putString("dockPage",dockPage)
        super.onSaveInstanceState(outState)
    }

    @Suppress("DEPRECATION")
    private fun syncSystemBars() {
        window.statusBarColor = PAPER
        window.navigationBarColor = PAPER
        if (Build.VERSION.SDK_INT >= 30) {
            val mask = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            window.insetsController?.setSystemBarsAppearance(if (isDark) 0 else mask,mask)
        } else {
            window.decorView.systemUiVisibility = if (isDark) 0 else
                (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR)
        }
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
        return Button(themedContext()).apply {
            text = title
            isAllCaps = false
            textSize = 15f
            gravity = Gravity.CENTER
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            minHeight = dp(48)
            minWidth = dp(48)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            setTextColor(ColorStateList(arrayOf(intArrayOf(-android.R.attr.state_enabled), intArrayOf()), intArrayOf(if (primary) Color.rgb(214,224,255) else MUTED, if(primary) Color.WHITE else INK)))
            background = RippleDrawable(ColorStateList.valueOf(palette.ripple), panel(color,14,if(primary) null else BORDER), null)
            setOnClickListener { action() }
            to.addView(this, if (weighted) LinearLayout.LayoutParams(0,-2,1f).apply { marginEnd = dp(6) } else LinearLayout.LayoutParams(-1,-2))
        }
    }
    private fun motionEnabled() = animationsOn && ValueAnimator.areAnimatorsEnabled()

    private fun installScreenShell() {
        root = RelativeLayout(this).apply {
            setBackgroundColor(PAPER)
            layoutParams = android.view.ViewGroup.LayoutParams(-1,-1)
        }
        headerSlot = FrameLayout(this).apply { id = View.generateViewId() }
        dockSlot = FrameLayout(this).apply { id = View.generateViewId() }
        root.addView(headerSlot, RelativeLayout.LayoutParams(-1,-2).apply { addRule(RelativeLayout.ALIGN_PARENT_TOP) })
        root.addView(dockSlot, RelativeLayout.LayoutParams(-1,-2).apply { addRule(RelativeLayout.ALIGN_PARENT_BOTTOM) })
        setContentView(root)
        // Android 15+ can enforce edge-to-edge. Earlier versions fit decor and resize
        // for the keyboard themselves. Do not consume/pad those layouts a second time.
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener { view, insets ->
                val bars = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                view.setPadding(bars.left,bars.top,bars.right,bars.bottom)
                insets
            }
            root.requestApplyInsets()
        }
    }

    internal fun frame(title: String?, showBack: Boolean = true, back: (() -> Unit)? = null) {
        backAction = back
        if (!::root.isInitialized) installScreenShell()
        root.setBackgroundColor(PAPER)
        headerSlot.removeAllViews()
        dockSlot.removeAllViews()
        val priorContent = if (::scroller.isInitialized) scroller else null
        if (priorContent != null) root.removeView(priorContent)
        if (title != null) {
            val bar = row().apply { setPadding(dp(14), dp(6), dp(14), dp(4)) }
            if (showBack && back != null) {
                val hit = label("‹",32f,AURA,true).apply {
                    gravity = Gravity.CENTER
                    contentDescription = "Back"
                    isFocusable = true
                    background = RippleDrawable(ColorStateList.valueOf(palette.ripple), panel(SURFACE2,14,BORDER), null)
                    setOnClickListener { back() }
                }
                bar.addView(hit, LinearLayout.LayoutParams(dp(48),dp(48)).apply { marginEnd = dp(11) })
            }
            val titleBox = stack(1)
            titleBox.addView(label("GUDDU PREPPER",10f,AURA,true).apply { letterSpacing = .12f })
            titleBox.addView(label(title,18f,INK,true))
            bar.addView(titleBox, LinearLayout.LayoutParams(0,-2,1f))
            headerSlot.addView(bar,FrameLayout.LayoutParams(-1,-2))
        }
        scroller = ScrollView(this).apply {
            isFillViewport = false
            isFocusable = false
            clipToPadding = false
        }
        body = stack(13).apply {
            setPadding(dp(18), dp(12), dp(18), dp(26))
            isFocusableInTouchMode = true
        }
        scroller.addView(body,FrameLayout.LayoutParams(-1,-2))
        root.addView(scroller,0,RelativeLayout.LayoutParams(-1,-1).apply {
            addRule(RelativeLayout.BELOW,headerSlot.id)
            addRule(RelativeLayout.ABOVE,dockSlot.id)
        })
        body.requestFocus()
        root.requestLayout()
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
        // Use a drawable background rather than a match-parent child inside the
        // scrollable wrap-content hero, so the hero measures only its real content.
        val copy = stack(7).apply {
            setPadding(dp(16),dp(13),dp(16),dp(14))
            background = GradientDrawable(GradientDrawable.Orientation.TL_BR,
                intArrayOf(palette.heroStart,palette.heroEnd)).apply {
                cornerRadius = dp(19).toFloat()
                setStroke(dp(1),BORDER)
            }
        }
        eyebrow(copy,"YOUR STUDY SPACE")
        heading(copy,"Ready, Guddu?",27f)
        val itemCount = java.text.NumberFormat.getIntegerInstance().format(book.questionCount)
        copy.addView(label("${book.chapters.size} chapters  ·  $itemCount practice items",13f,MUTED))
        button(copy,"Open Social Science",true) { studyPaths() }
        body.addView(copy,LinearLayout.LayoutParams(-1,-2))
        eyebrow(body,"QUICK START")
        heading(body,"Choose a discipline",21f)
        disciplineGrid()
        dock("Study")
    }

    private fun studyPaths() {
        frame("Social Science",back=::home)
        eyebrow(body,"CLASS X · CBSE 087")
        heading(body,"Choose a discipline",26f)
        paragraph(body,"Open a discipline, then pick a chapter to practise.")
        scopeRail(body, ::studyPaths)
        disciplineGrid(fromPaths = true)
        dock("Study")
    }

    private fun disciplineGrid(fromPaths: Boolean = false) {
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
                    setOnClickListener { subject=name; chapterList(fromPaths) }
                }
                btn.addView(iconBadge(iconNames[i], i==2))
                btn.addView(label(name,16f,INK,true))
                val total=book.chapters.count { it.subject==name && (!board || it.topics.any(Topic::inBoard)) }
                btn.addView(label("$total chapters",12f,MUTED))
                grid.addView(btn,LinearLayout.LayoutParams(0,-2,1f).apply { if(column==0) marginEnd=dp(10) })
            }
            body.addView(grid)
        }
    }
    private fun statusTag(text:String) = label("●  $text",9f,ROSE,true).apply {
        letterSpacing=.1f
        setPadding(dp(8),dp(6),dp(8),dp(6))
        background=panel(RED_PANEL,9,BORDER)
    }
    private fun dock(selected:String) {
        dockPage = selected
        val items = listOf(Triple("Study","home",::home),Triple("Review","review",::review),Triple("Settings","settings",::settings))
        val target = items.indexOfFirst { it.first == selected }.coerceAtLeast(0)
        val prior = previousDockIndex
        previousDockIndex = target
        // The indicator is drawn behind the tabs. It cannot participate in
        // measure/layout or intercept a tap, and a disabled animator is static.
        val bar = object : LinearLayout(this) {
            private val base = panel(palette.dock,20,BORDER)
            private val pill = panel(SURFACE2,14,BORDER)
            private var position = (if (motionEnabled()) prior ?: target else target).toFloat()
            private var motion: ValueAnimator? = null
            init { setWillNotDraw(false) }
            override fun onAttachedToWindow() {
                super.onAttachedToWindow()
                if (motionEnabled() && position != target.toFloat()) {
                    motion = ValueAnimator.ofFloat(position,target.toFloat()).apply {
                        duration = 220
                        interpolator = DecelerateInterpolator()
                        addUpdateListener { position = it.animatedValue as Float; invalidate() }
                        start()
                    }
                }
            }
            override fun onDetachedFromWindow() {
                motion?.cancel()
                motion = null
                super.onDetachedFromWindow()
            }
            override fun onDraw(canvas: android.graphics.Canvas) {
                super.onDraw(canvas)
                base.setBounds(0,0,width,height)
                base.draw(canvas)
                if (childCount != items.size || width <= paddingLeft + paddingRight) return
                val start = position.toInt().coerceIn(0,childCount-1)
                val end = (start + 1).coerceAtMost(childCount - 1)
                val f = (position - start).coerceIn(0f,1f)
                val from = getChildAt(start)
                val to = getChildAt(end)
                val x = (from.left + (to.left - from.left)*f).toInt()
                pill.setBounds(x,paddingTop,x+from.width,height-paddingBottom)
                pill.draw(canvas)
            }
        }.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(5),dp(5),dp(5),dp(5))
        }
        dockSlot.addView(bar,FrameLayout.LayoutParams(-1,-2).apply { setMargins(dp(13),dp(4),dp(13),dp(8)) })
        items.forEach { (title,icon,action) ->
            val current = title==selected
            val nav = stack(2).apply {
                gravity=Gravity.CENTER
                minimumHeight=dp(50)
                setPadding(dp(4),dp(3),dp(4),dp(3))
                isFocusable=true
                background=RippleDrawable(ColorStateList.valueOf(palette.ripple),panel(Color.TRANSPARENT,14),panel(Color.WHITE,14))
                isSelected=current
                contentDescription=title
                setOnClickListener { if (!current || title == "Study") action() }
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
    private fun tileBackground(color:Int=SURFACE) = RippleDrawable(ColorStateList.valueOf(palette.ripple),panel(color,18,BORDER),null)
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
    private var chapterListFromPaths = false

    private fun chapterList(fromPaths: Boolean = chapterListFromPaths) {
        val current = subject ?: return home()
        chapterListFromPaths = fromPaths
        frame(current, back=if (fromPaths) ::studyPaths else ::home)
        scopeRail(body) { chapterList(fromPaths) }
        val match = stack(9)
        val input = EditText(themedContext()).apply {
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
        frame(ch.subject, back=if (selectedTopic == null) ({ chapterList() }) else ({ chapter(ch) }))
        val intro = card(body,SURFACE2)
        eyebrow(intro,if (board) "BOARD PREP" else "ALL SYLLABUS")
        heading(intro,ch.title,27f)
        val topic = selectedTopic?.let(ch::topic)
        if (topic != null) paragraph(intro,topic.title)
        val visibleTopics = ch.topics.filter { !board || it.inBoard() }.filter { topic == null || it.id == topic.id }
        val kinds = listOf("objective" to "MCQs and objective", "written" to "Written answers", "case" to "Case studies", "date" to "Date flashcards")
        if (topic == null && visibleTopics.size > 1) {
            button(body,"Practice one topic") {
                val titles = visibleTopics.map(Topic::title).toTypedArray()
                AlertDialog.Builder(themedContext()).setTitle("Choose a topic").setItems(titles) { _, i -> chapter(ch,visibleTopics[i].id) }.show()
            }
        }
        if (visibleTopics.isNotEmpty()) practiceTile("book","Read lessons and recall","${visibleTopics.size} micro topics") { lesson(ch,visibleTopics,0,selectedTopic) }
        if (topic == null && book.chapterKeywords(ch.id) != null) {
            practiceTile("book","Chapter keywords","Definitions and NCERT sections") { chapterKeywords(ch) }
        }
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
    private fun chapterKeywords(ch: Chapter) {
        val info = book.chapterKeywords(ch.id) ?: return chapter(ch)
        frame(ch.title) { chapter(ch) }
        eyebrow(body, "CHAPTER REFERENCE")
        heading(body, "Chapter keywords", 27f)
        paragraph(body,"Learn what each term means and how to use it. These words alone do not earn marks.")
        val terms = info.optJSONArray("terms")?.objects().orEmpty()
        terms.groupBy { it.text("section") }.forEach { (section, list) ->
            val block = card(body,SURFACE2)
            if (section.isNotBlank()) eyebrow(block,section)
            list.forEach { row ->
                heading(block,row.text("term"),17f)
                paragraph(block,row.text("meaning"),INK)
            }
        }
        val url = info.text("source")
        if (url.startsWith("https://ncert.nic.in/") || url.startsWith("https://www.ncert.nic.in/")) {
            button(body,"Open official NCERT chapter") {
                runCatching {
                    startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(url)))
                }.onFailure { paragraph(body,url) }
            }
        } else if(url.isNotBlank()) paragraph(body,"Reference: $url")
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
        val appearance = card(body)
        eyebrow(appearance,"APPEARANCE")
        heading(appearance,"Theme",19f)
        paragraph(appearance,"Choose a theme or follow this phone’s light and dark setting.")
        val themes = RadioGroup(themedContext()).apply { orientation = RadioGroup.HORIZONTAL }
        appearance.addView(themes,LinearLayout.LayoutParams(-1,-2))
        val choices = ThemeChoice.entries.associateBy { View.generateViewId() }
        choices.forEach { (viewId, opt) ->
            themes.addView(RadioButton(themedContext()).apply {
                id = viewId
                text = opt.title
                setTextColor(INK)
                buttonTintList = selectionColors()
                minHeight = dp(48)
            },RadioGroup.LayoutParams(0,-2,1f))
        }
        themes.check(choices.entries.first { it.value == choice }.key)
        themes.setOnCheckedChangeListener { _, id ->
            choices[id]?.takeIf { it != choice }?.let { newChoice ->
                choice = newChoice
                prefs.edit().putString("uiTheme",newChoice.name).apply()
                syncSystemBars()
                settings()
            }
        }
        appearance.addView(Switch(themedContext()).apply {
            text = "UI animations"
            setTextColor(INK)
            minHeight = dp(48)
            isChecked = animationsOn
            thumbTintList = selectionColors()
            trackTintList = ColorStateList(
                arrayOf(intArrayOf(android.R.attr.state_checked),intArrayOf()),intArrayOf(BLUE,BORDER))
            setOnCheckedChangeListener { _, value ->
                animationsOn = value
                prefs.edit().putBoolean("uiAnimations",value).apply()
            }
        },LinearLayout.LayoutParams(-1,-2))
        paragraph(appearance,"Turn off the sliding navigation highlight. Android’s animation settings still apply.")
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
