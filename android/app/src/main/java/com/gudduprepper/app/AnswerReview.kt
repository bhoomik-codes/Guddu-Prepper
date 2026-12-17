package com.gudduprepper.app

import java.text.Normalizer
import java.util.Locale

/** A local lexical cue, deliberately not a semantic classifier or a marks calculator. */
internal object AnswerReview {
    private val boundary = Regex("[^\\p{L}\\p{N}]+")
    private val accents = Regex("\\p{M}+")
    private val clauseBreak = Regex("[.!?;\\n]+|\\b(?:but|however|instead|rather)\\b",RegexOption.IGNORE_CASE)
    private val caution = setOf("not","no","never","false","incorrect","wrong","without","neither","nor",
        "isn't","aren't","wasn't","weren't","don't","doesn't","didn't","cannot","can't","won't","wouldn't","shouldn't")
    private val cautionNormalized = caution.map(::normalize)
    private val filler = setOf("a","an","the","to","for","and","are","is","of","on","as","it","at","be","in","by","this","that","or")
    private fun normalize(value: String): String = boundary.replace(
        accents.replace(Normalizer.normalize(value.lowercase(Locale.ROOT), Normalizer.Form.NFD),""),
        " "
    ).trim()
    private fun has(text: String, phrase: String): Boolean = phrase.isNotBlank() && " $text ".contains(" $phrase ")
    private fun cautionOf(text: String) = cautionNormalized.filter { has(text,it) }.toSet()
    private fun normalizedClauses(answer: String) = answer.take(3500).split(clauseBreak).map(::normalize).filter { it.isNotBlank() }
    private fun blocked(clause: String, required: List<String>): Boolean {
        val selected = required.flatMap { cautionOf(it) }.toSet()
        return (cautionOf(clause) - selected).isNotEmpty()
    }

    fun likelyCovered(answer: String, alternatives: List<List<String>>, point: String): Boolean {
        val patterns = alternatives.map { row -> row.map(::normalize).filter(String::isNotEmpty) }
            .filter(List<String>::isNotEmpty)
        val clauses = normalizedClauses(answer)
        if (patterns.isNotEmpty()) return clauses.any { clause ->
            patterns.any { pattern -> !blocked(clause, pattern) && pattern.all { has(clause,it) } }
        }
        // Uncurated fallback is stricter: look for the exact normalized rubric clause, not a
        // bag of single words. Short single-keyword points remain available for manual review.
        val expected = normalize(point)
        if (expected.split(' ').filterNot { it in filler || it.isBlank() }.distinct().size < 2) return false
        return clauses.any { !blocked(it,listOf(expected)) && has(it,expected) }
    }
}
