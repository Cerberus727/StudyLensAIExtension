const BASE_URL = 'http://localhost:8000'

async function request(endpoint, body) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }

  return response.json()
}

/**
 * Generate structured study notes
 * POST /generate-notes
 * Returns: StudyPackResponse { overview, key_concepts, definitions, detailed_notes, common_mistakes, revision_sheet, key_takeaways }
 */
export async function generateNotes(youtubeUrl) {
  return request('/generate-notes', { youtube_url: youtubeUrl })
}

/**
 * Generate video outline with timestamps
 * POST /generate-outline
 * Returns: { outline: [ { timestamp, display_time, title } ] }
 */
export async function generateOutline(youtubeUrl) {
  return request('/generate-outline', { youtube_url: youtubeUrl })
}

/**
 * Ask AI Tutor a question about the lecture
 * POST /ask-lecture
 * Returns: TutorResponse { direct_answer, lecture_explanation, additional_context, covered_in_lecture, relevant_sections }
 */
export async function askLecture(youtubeUrl, question) {
  return request('/ask-lecture', { youtube_url: youtubeUrl, question })
}

/**
 * Export PDF — triggers binary download
 * POST /export-pdf
 * Returns: Blob (application/pdf)
 */
export async function exportPdf(youtubeUrl) {
  const response = await fetch(`${BASE_URL}/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ youtube_url: youtubeUrl }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'PDF generation failed' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }

  return response.blob()
}
