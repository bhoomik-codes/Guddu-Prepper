package com.gudduprepper.app

import android.content.res.AssetManager
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.hypot

internal fun JSONArray.objects(): List<JSONObject> = (0 until length()).map(::getJSONObject)
internal fun JSONArray.strings(): List<String> = (0 until length()).map(::getString)
internal fun JSONObject.objects(key: String): List<JSONObject> = getJSONArray(key).objects()
internal fun JSONObject.text(key: String): String = optString(key, "")

internal data class Topic(val id: String, val title: String, val scopes: List<String>, val lesson: String, val recall: JSONObject) {
    fun inBoard() = "theory" in scopes || "map" in scopes
}

internal data class Chapter(val id: String, val title: String, val subject: String, val topics: List<Topic>, val items: List<JSONObject>) {
    fun topic(id: String) = topics.firstOrNull { it.id == id }
    fun questionList(type: String, board: Boolean, selectedTopic: String? = null) = items.filter {
        it.text("kind") == type && (!board || "theory" in topic(it.text("topic"))?.scopes.orEmpty()) &&
            (selectedTopic == null || selectedTopic == it.text("topic"))
    }
}

internal data class XY(val x: Float, val y: Float) {
    companion object {
        fun read(p: JSONObject) = XY(p.getDouble("x").toFloat(), p.getDouble("y").toFloat())
    }
}

internal data class MapQuestion(
    val id: String, val chapter: String, val name: String, val category: String, val mode: String,
    val targets: List<XY>, val tolerance: Float, val regions: List<List<XY>>, val note: String
) {
    fun matches(pin: XY): Boolean = if (regions.isEmpty()) {
        targets.any { hypot(it.x - pin.x, it.y - pin.y) <= tolerance }
    } else regions.any { polygon ->
        var within = false
        var j = polygon.lastIndex
        for (i in polygon.indices) {
            val a = polygon[i]
            val b = polygon[j]
            if ((a.y > pin.y) != (b.y > pin.y) &&
                pin.x < (b.x - a.x) * (pin.y - a.y) / (b.y - a.y) + a.x) within = !within
            j = i
        }
        within
    }
}

internal class Curriculum(private val assets: AssetManager) {
    private fun read(name: String) = assets.open(name).bufferedReader().use { it.readText() }
    val subjects = listOf("History", "Geography", "Political Science", "Economics")
    val chapters = listOf("history", "geography", "civics", "economics").flatMap { file ->
        JSONArray(read("$file.json")).objects().map { chapter ->
            Chapter(chapter.text("id"), chapter.text("title"), chapter.text("discipline"), chapter.objects("topics").map {
                Topic(it.text("id"), it.text("title"), it.getJSONArray("scope").strings(), it.text("lesson"), it.getJSONObject("recall"))
            }, chapter.objects("items"))
        }
    }
    private val answerReview: JSONObject by lazy {
        runCatching { JSONObject(read("answer-review.json")) }.getOrElse { JSONObject() }
    }
    fun writtenReview(id: String): JSONObject? = answerReview.optJSONObject("questions")?.optJSONObject(id)
    fun chapterKeywords(id: String): JSONObject? = answerReview.optJSONObject("chapters")?.optJSONObject(id)
    private val mapPack = JSONObject(read("map.json"))
    val mapWidth = mapPack.getDouble("width").toFloat()
    val mapHeight = mapPack.getDouble("height").toFloat()
    val map = mapPack.objects("items").map {
        val regions = it.optJSONArray("regions")
        MapQuestion(it.text("id"), it.text("chapter"), it.text("name"), it.text("category"), it.text("mode"),
            it.objects("targets").map(XY::read), it.getDouble("tolerance").toFloat(),
            if (regions == null) emptyList() else (0 until regions.length()).map { n -> regions.getJSONArray(n).objects().map(XY::read) },
            it.text("note"))
    }
    val questionCount = chapters.sumOf { it.items.size } + map.size
}
