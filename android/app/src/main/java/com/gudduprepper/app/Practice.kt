package com.gudduprepper.app

import android.app.AlertDialog
import android.graphics.Color
import android.view.Gravity
import android.view.View
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.graphics.BitmapFactory
import android.graphics.Paint
import org.json.JSONObject
import java.math.BigDecimal
import java.math.RoundingMode
import kotlin.math.min

private fun count(n: Double) = BigDecimal.valueOf(n).setScale(2,RoundingMode.HALF_UP).stripTrailingZeros().toPlainString()
private fun JSONObject.marks() = optDouble("marks",1.0)

internal fun MainActivity.startPractice(
    ch: Chapter, questions: List<JSONObject>, title: String, resumeKey: String,
    index: Int = progress.position(resumeKey).coerceIn(0, questions.lastIndex), back: () -> Unit
) {
    val q = questions[index]
    val id = q.text("id")
    progress.position(resumeKey,index)
    frame(ch.title,back=back)
    eyebrow(body,title.uppercase())
    val toolbar = row()
    body.addView(toolbar)
    button(toolbar,"${index + 1} of ${questions.size}",false,true) {
        if (questions.size == 1) return@button
        jumpTo(questions.size,index) { startPractice(ch,questions,title,resumeKey,it,back) }
    }.contentDescription = "Question ${index+1} of ${questions.size}. Jump to question"
    val saved = progress.bookmarked(id)
    button(toolbar,if (saved) "★ Saved" else "☆ Bookmark",false,true) {
        val mark = progress.toggle(id)
        (toolbar.getChildAt(1) as TextView).text = if (mark) "★ Saved" else "☆ Bookmark"
    }
    practiceMeter(index+1,questions.size)
    val qBody = card(body)
    val doneArea = stack(6)
    val updateDone: (Double,Boolean) -> Unit = { score, self ->
        progress.record(id,score,self)
        refreshConfidence(doneArea,id)
    }
    when (q.text("kind")) {
        "objective" -> objective(qBody,q,updateDone)
        "written" -> written(qBody,q,updateDone)
        "case" -> case(qBody,q,updateDone)
        "date" -> flash(qBody,q,updateDone)
    }
    body.addView(doneArea)
    val controls = row()
    body.addView(controls)
    button(controls,"Previous",false,true) { startPractice(ch,questions,title,resumeKey,index-1,back) }.isEnabled = index > 0
    button(controls,"Next",true,true) { startPractice(ch,questions,title,resumeKey,index+1,back) }.isEnabled = index < questions.lastIndex
}

internal fun MainActivity.jumpTo(total: Int, index: Int, done: (Int) -> Unit) {
    val input = EditText(themedContext()).apply {
        inputType = android.text.InputType.TYPE_CLASS_NUMBER
        setText((index+1).toString())
        selectAll()
    }
    val d = AlertDialog.Builder(themedContext()).setTitle("Go to question (1–$total)")
        .setView(input).setNegativeButton("Cancel",null).setPositiveButton("Go",null).create()
    d.setOnShowListener {
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val dest = input.text.toString().toIntOrNull()
            if (dest == null || dest !in 1..total) input.error = "Enter a number from 1 to $total"
            else { d.dismiss(); done(dest-1) }
        }
    }
    d.show()
}

internal fun MainActivity.refreshConfidence(to: LinearLayout, id: String) {
    to.removeAllViews()
    val p = progress.attempt(id) ?: return
    val c = card(to,SURFACE2)
    paragraph(c,"Last check: ${count(p.getDouble("score")*100)}% · How sure were you?")
    val rail = row()
    c.addView(rail)
    listOf("Unsure","Okay","Solid").forEachIndexed { i, value ->
        button(rail,value,p.getInt("confidence") == i+1,true) { progress.confidence(id,i+1); refreshConfidence(to,id) }
    }
}

private fun MainActivity.objective(to: LinearLayout, q: JSONObject, done: (Double,Boolean) -> Unit) {
    eyebrow(to,(q.text("format").ifBlank { "Objective" }) + " · " + count(q.marks()) + " mark")
    val image = q.text("id") == "hist-europe-q-image"
    heading(to, if(image) "Identify the two national allegories shown, from A to B." else q.text("prompt"),20f)
    if (image) {
        val pic = requireNotNull(assets.open("allegories.png").use { BitmapFactory.decodeStream(it) })
        val art = object : View(this) {
            override fun onDraw(c: android.graphics.Canvas) {
                val scale = min(width.toFloat()/pic.width,height.toFloat()/pic.height)
                c.save(); c.translate((width-pic.width*scale)/2f,(height-pic.height*scale)/2f); c.scale(scale,scale)
                c.drawBitmap(pic,0f,0f,Paint(Paint.FILTER_BITMAP_FLAG)); c.restore()
            }
        }
        art.contentDescription = "Figure A wears a red Liberty cap. Figure B wears an oak-leaf crown."
        to.addView(art,LinearLayout.LayoutParams(-1,dp(175)))
    }
    val opts = q.getJSONArray("options").strings()
    val correct = q.getInt("answer")
    val selection = stack(5)
    to.addView(selection)
    val result = stack(6)
    var choice = -1
    var revealed = false
    lateinit var check: android.widget.Button
    fun redraw() {
        selection.removeAllViews()
        opts.forEachIndexed { i, text ->
            val chosen = i == choice
            val prefix = when {
                revealed && i == correct -> "✓ "
                revealed && chosen -> "✗ "
                else -> "${'A'+i}. "
            }
            button(selection,prefix + text,(chosen && !revealed) || (revealed && i==correct)) {
                choice = i
                redraw()
            }.apply {
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                isEnabled = !revealed
                if (revealed && chosen && i!=correct) {
                    background=panel(RED_PANEL,14,ROSE)
                    setTextColor(ROSE)
                }
            }
        }
        check.isEnabled = choice >= 0
    }
    check = button(to,"Check answer",true) {
        revealed = true
        redraw()
        check.visibility = View.GONE
        val box = card(result,if(choice==correct) SURFACE2 else RED_PANEL)
        heading(box,if(choice==correct) "Correct" else "Correct answer: " + opts[correct],17f)
        paragraph(box,q.text("explanation"),INK)
        q.optJSONArray("distractors")?.strings()?.forEach { paragraph(box,it) }
        box.announceForAccessibility(if(choice==correct) "Correct" else "Review the correct answer")
        done(if(choice==correct) 1.0 else 0.0,false)
    }
    to.addView(result)
    redraw()
}

private fun MainActivity.written(to: LinearLayout,q: JSONObject,done: (Double,Boolean) -> Unit) {
    val marks = q.marks()
    val words = when(marks) { 2.0 -> 40; 3.0 -> 60; 5.0 -> 120; else -> null }
    eyebrow(to,count(marks) + " marks" + (words?.let { " · up to $it words" } ?: ""))
    heading(to,q.text("prompt"),20f)
    paragraph(to,"Type your answer for private key-point feedback, or write in your notebook and check it yourself.")
    val draft = EditText(themedContext()).apply {
        hint = "Type your answer"
        contentDescription = "Type your answer"
        inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE or android.text.InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
        gravity = Gravity.TOP or Gravity.START
        minLines = 4
        maxLines = 10
        textSize = 16f
        setTextColor(INK)
        setHintTextColor(MUTED)
        background = panel(SURFACE2,15,BORDER)
        setPadding(dp(13),dp(11),dp(13),dp(11))
        filters = arrayOf(android.text.InputFilter.LengthFilter(3500))
        isSaveEnabled = false
    }
    to.addView(draft,LinearLayout.LayoutParams(-1,-2))
    val rubric = q.objects("groups")
    val review = book.writtenReview(q.text("id"))
    val patterns = review?.optJSONArray("groups")
    val feedback = stack(9)
    button(to,"Check my answer",true) {
        val answer = draft.text.toString().trim()
        if (answer.isBlank()) {
            draft.error = "Type an answer to check"
            draft.requestFocus()
            return@button
        }
        (getSystemService(android.content.Context.INPUT_METHOD_SERVICE) as? android.view.inputmethod.InputMethodManager)
            ?.hideSoftInputFromWindow(draft.windowToken,0)
        feedback.removeAllViews()
        val box = card(feedback,SURFACE2)
        heading(box,"Key-point feedback",18f)
        paragraph(box,"Likely means matching words or phrases were found. Verify the meaning yourself; this is not a grade.")
        rubric.forEachIndexed { g,group ->
            heading(box,group.text("label"),16f)
            group.objects("points").forEachIndexed { i,point ->
                val aliases = patterns?.optJSONArray(g)?.optJSONArray(i)
                val alternatives = if (aliases == null) emptyList() else (0 until aliases.length()).mapNotNull { row ->
                    aliases.optJSONArray(row)?.strings()
                }
                val shown = point.text("text")
                val covered = AnswerReview.likelyCovered(answer,alternatives,shown)
                paragraph(box,(if (covered) "Likely covered · " else "Review this point · ") + shown,if (covered) AURA else INK)
            }
        }
        box.announceForAccessibility("Key-point feedback ready")
    }
    draft.addTextChangedListener(object : android.text.TextWatcher {
        override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
        override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) { feedback.removeAllViews() }
        override fun afterTextChanged(s: android.text.Editable?) = Unit
    })
    to.addView(feedback)
    val reveal = stack(9)
    lateinit var show: android.widget.Button
    show = button(to,"View detailed solution and self-check") {
        show.visibility = View.GONE
        val model = card(reveal,SURFACE2)
        heading(model,"Model answer",17f)
        paragraph(model,q.text("model"),INK)
        if(q.text("evidence").isNotBlank()) paragraph(model,q.text("evidence"))
        val authored = review?.optJSONArray("steps")?.strings().orEmpty()
        if (authored.isNotEmpty()) {
            heading(model,"Solution walkthrough",17f)
            authored.forEachIndexed { i,step -> paragraph(model,"${i+1}. $step",INK) }
        }
        heading(model,"Marking points",17f)
        paragraph(model,"After comparing with the solution, tick the points you actually explained. Equivalent wording counts; a group cannot exceed its cap.")
        val selected = mutableSetOf<Pair<Int,Int>>()
        val scoreText = label("0 / ${count(marks)} · self-assessed",17f,AURA,true)
        fun score() = rubric.mapIndexed { i,g ->
            min(g.getDouble("cap"),g.objects("points").mapIndexed { j,pt ->
                if ((i to j) in selected) pt.getDouble("marks") else 0.0
            }.sum())
        }.sum().coerceAtMost(marks)
        rubric.forEachIndexed { i,g ->
            val c = card(reveal,SURFACE2)
            heading(c,g.text("label") + " · max " + count(g.getDouble("cap")),17f)
            g.objects("points").forEachIndexed { j,p ->
                c.addView(CheckBox(themedContext()).apply {
                    buttonTintList = selectionColors()
                    text = p.text("text") + " (${count(p.getDouble("marks"))})"
                    textSize = 15f
                    minHeight = dp(48)
                    setTextColor(INK)
                    setOnCheckedChangeListener { _, value ->
                        if (value) selected.add(i to j) else selected.remove(i to j)
                        scoreText.text = "${count(score())} / ${count(marks)} · self-assessed"
                    }
                })
            }
        }
        reveal.addView(scoreText)
        lateinit var save: android.widget.Button
        save = button(reveal,"Save self-check score",true) {
            done(score()/marks,true)
            save.text = "Score saved"
        }
    }
    to.addView(reveal)
}

private fun MainActivity.case(to: LinearLayout,q: JSONObject,done: (Double,Boolean) -> Unit) {
    heading(to,q.text("prompt"),20f)
    val passage = card(to,SURFACE2)
    eyebrow(passage,"SOURCE")
    paragraph(passage,q.text("passage"),INK)
    val qs = q.objects("questions")
    val total = qs.sumOf { it.marks() }
    val scores = mutableMapOf<Int,Double>()
    val summary = label("0 / ${qs.size} parts checked",16f,MUTED)
    var score = 0.0
    lateinit var save: android.widget.Button
    qs.forEachIndexed { i, part ->
        val panel = card(to,SURFACE2)
        eyebrow(panel,"PART ${i+1} / ${qs.size}")
        val finish: (Double,Boolean)->Unit = { value,_ ->
            scores[i] = value*part.marks()
            score = scores.values.sum()
            summary.text = "${scores.size} / ${qs.size} checked · ${count(score)} / ${count(total)} marks"
            save.isEnabled = scores.size == qs.size
            save.text = "Save case result"
        }
        if (part.text("kind") == "objective") objective(panel,part,finish) else written(panel,part,finish)
    }
    to.addView(summary)
    save = button(to,"Save case result",true) {
        done(score/total,qs.any { it.text("kind")=="written" })
        save.text = "Case result saved"
        save.isEnabled = false
    }
    save.isEnabled = false
}

private fun MainActivity.flash(to: LinearLayout, q: JSONObject, done: (Double,Boolean) -> Unit) {
    eyebrow(to,"DATE FLASHCARD")
    heading(to,q.text("prompt"),21f)
    lateinit var answer: android.widget.Button
    answer = button(to,"Reveal date",true) {
        answer.visibility = View.GONE
        heading(to,q.text("answer"),20f)
        val row = row()
        to.addView(row)
        button(row,"Missed it",false,true) { done(0.0,true); row.visibility=View.GONE }
        button(row,"Got it",true,true) { done(1.0,true); row.visibility=View.GONE }
    }
}

internal fun MainActivity.practiceMeter(position:Int,count:Int) {
    val rail = row().apply { background=panel(BORDER,4) }
    val half = position.toFloat()/count.coerceAtLeast(1)
    rail.addView(View(this).apply { background=panel(if (position==count) ROSE else BLUE,4) },
        LinearLayout.LayoutParams(0,-1,half))
    if(half < 1f) rail.addView(View(this),LinearLayout.LayoutParams(0,-1,1f-half))
    rail.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
    body.addView(rail,LinearLayout.LayoutParams(-1,dp(5)))
}
