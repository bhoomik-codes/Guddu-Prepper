package com.gudduprepper.app

import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.min

internal class Progress(private val prefs: SharedPreferences) {
    fun attempt(id: String): JSONObject? = prefs.getString("a:$id", null)?.let(::JSONObject)
    fun score(id: String): Double? = attempt(id)?.getDouble("score")
    fun bookmarked(id: String) = prefs.getBoolean("b:$id", false)
    fun toggle(id: String): Boolean {
        val saved = !bookmarked(id)
        prefs.edit().putBoolean("b:$id",saved).apply()
        return saved
    }
    fun position(id: String) = prefs.getInt("p:$id", 0)
    fun position(id: String, value: Int) { prefs.edit().putInt("p:$id", value).apply() }
    fun attempts(): List<JSONObject> = prefs.all.filterKeys { it.startsWith("a:") }.values.mapNotNull {
        (it as? String)?.let { s -> runCatching { JSONObject(s) }.getOrNull() }
    }

    fun record(id: String, score: Double, self: Boolean = false) {
        val old = attempt(id)
        val streak = if (score >= 0.7) (old?.optInt("streak") ?: 0) + 1 else 0
        val now = System.currentTimeMillis()
        prefs.edit().putString("a:$id", JSONObject()
            .put("id", id).put("score", score.coerceIn(0.0, 1.0)).put("confidence", 2)
            .put("streak", streak).put("at", now).put("due", due(score, 2, streak, now)).put("self", self).toString()).apply()
    }
    fun confidence(id: String, value: Int) {
        val a = attempt(id) ?: return
        a.put("confidence", value).put("due", due(a.getDouble("score"), value, a.getInt("streak"), a.getLong("at")))
        prefs.edit().putString("a:$id", a.toString()).apply()
    }
    private fun due(score: Double, confidence: Int, streak: Int, at: Long): Long {
        val days = if (score < 0.7) 1 else if (confidence < 2) 2 else min(30, 1 shl streak.coerceIn(1, 5))
        return at + days * 86_400_000L
    }
    fun export(): String {
        val marks = prefs.all.filter { it.key.startsWith("b:") && it.value == true }.keys
            .map { JSONObject().put("id", it.removePrefix("b:")) }
        val positions = prefs.all.filterKeys { it.startsWith("p:") }.map {
            JSONObject().put("id", it.key.removePrefix("p:")).put("value", it.value)
        }
        return JSONObject().put("version", 1).put("attempts", JSONArray(attempts()))
            .put("positions", JSONArray(positions)).put("bookmarks", JSONArray(marks)).toString(2)
    }
    fun merge(raw: String) {
        val doc = JSONObject(raw)
        require(doc.getInt("version") == 1)
        val attempts = doc.objects("attempts")
        val positions = doc.objects("positions")
        val bookmarks = doc.objects("bookmarks")
        require(attempts.size + positions.size + bookmarks.size <= 20000)
        val edit = prefs.edit()
        attempts.forEach {
            val id = candidateId(it)
            require(it.getDouble("score") in 0.0..1.0 && it.getInt("confidence") in 1..3 && it.getInt("streak") >= 0 &&
                it.getLong("at") >= 0 && it.getLong("due") >= 0)
            it.getBoolean("self")
            if ((attempt(id)?.getLong("at") ?: -1) <= it.getLong("at")) edit.putString("a:$id", it.toString())
        }
        bookmarks.forEach { edit.putBoolean("b:${candidateId(it)}", true) }
        positions.forEach { val value = it.getInt("value"); require(value >= 0); edit.putInt("p:${candidateId(it)}", value) }
        edit.apply()
    }
    private fun candidateId(o: JSONObject) = o.getString("id").also { require(it.isNotBlank() && it.length <= 400) }
}
