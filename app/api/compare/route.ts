import { NextRequest, NextResponse } from "next/server"
import { marked } from "marked"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { companyA, companyB } = body

    // Validate inputs
    if (!companyA || !companyB) {
      return NextResponse.json(
        { error: "Both company names are required" },
        { status: 400 }
      )
    }

    // Call Langflow API
    const langflowResponse = await fetch(
      "https://api.langflow.astra.datastax.com/lf/d273ab0d-745f-4348-914b-89aae224e2ce/api/v1/run/9e7319a0-3cca-497b-a8c9-11613cb077b3?stream=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.LANGFLOW_API_KEY}`,
        },
        body: JSON.stringify({
          output_type: "chat",
          input_type: "text",
          tweaks: {
            "TextInput-mN0DD": {
              input_value: companyA,
            },
            "TextInput-RgYYj": {
              input_value: companyB,
            },
          },
        }),
      }
    )

    if (!langflowResponse.ok) {
      throw new Error(`Langflow API error: ${langflowResponse.statusText}`)
    }

    const data = await langflowResponse.json()

    // Extract the message text from the response
    const messageText = data?.outputs?.[0]?.outputs?.[0]?.results?.message?.text

    if (!messageText) {
      throw new Error("Invalid response format from Langflow API")
    }

    // Split the response into table and summary
    const parts = messageText.split("### Summary")
    const tableMarkdown = parts[0].trim()
    const summaryText = parts[1] ? parts[1].trim() : ""

    // Convert markdown table to HTML
    const tableHtml = await marked(tableMarkdown)

    // Add styling to the HTML table
    const styledTableHtml = tableHtml.replace(
      "<table>",
      '<table class="w-full border-collapse">'
    )
      .replace(
        /<thead>/g,
        '<thead class="bg-gray-50">'
      )
      .replace(
        /<th>/g,
        '<th class="px-6 py-4 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">'
      )
      .replace(
        /<tr>/g,
        '<tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">'
      )
      .replace(
        /<td>/g,
        '<td class="px-6 py-4 text-sm text-gray-700">'
      )

    return NextResponse.json({
      table: styledTableHtml,
      summary: summaryText,
    })
  } catch (error: any) {
    console.error("Comparison error:", error)

    return NextResponse.json(
      { error: error?.message || "Failed to compare companies" },
      { status: 500 }
    )
  }
}
