"use client"

import { useState } from "react"
import { Loader2, ArrowRight } from "lucide-react"

interface ComparisonResult {
  table: string
  summary: string
}

export default function Home() {
  const [companyA, setCompanyA] = useState("")
  const [companyB, setCompanyB] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ComparisonResult | null>(null)
  const [error, setError] = useState("")

  const handleCompare = async () => {
    if (!companyA || !companyB) {
      setError("Please enter both company names")
      return
    }

    setIsLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/compare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyA,
          companyB,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to compare companies")
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
            Competitor Comparison Tool
          </h1>
          <p className="text-gray-600 mt-1">AI-powered side-by-side company analysis</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Input Section */}
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 transform transition-all duration-300 hover:shadow-2xl">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Compare Two Companies</h2>

            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company A
                </label>
                <input
                  type="text"
                  value={companyA}
                  onChange={(e) => setCompanyA(e.target.value)}
                  placeholder="e.g., Target"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all duration-200 text-lg"
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center justify-center mt-6 md:mt-0">
                <div className="bg-gradient-to-r from-indigo-500 to-pink-500 p-3 rounded-full">
                  <ArrowRight className="h-6 w-6 text-white" />
                </div>
              </div>

              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company B
                </label>
                <input
                  type="text"
                  value={companyB}
                  onChange={(e) => setCompanyB(e.target.value)}
                  placeholder="e.g., Walmart"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all duration-200 text-lg"
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              onClick={handleCompare}
              disabled={isLoading || !companyA || !companyB}
              className="w-full mt-8 bg-gradient-to-r from-indigo-600 to-pink-600 text-white px-8 py-4 rounded-xl hover:from-indigo-700 hover:to-pink-700 transition-all duration-200 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  Analyzing Companies...
                </>
              ) : (
                "Compare Now"
              )}
            </button>

            {error && (
              <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg animate-in slide-in-from-top duration-300">
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            )}
          </div>

          {/* Results Section */}
          {result && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
              {/* Table */}
              <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                <div className="p-6 bg-gradient-to-r from-indigo-600 to-pink-600">
                  <h3 className="text-2xl font-bold text-white">Comparison Table</h3>
                </div>

                <div className="overflow-x-auto">
                  <div
                    className="p-6"
                    dangerouslySetInnerHTML={{ __html: result.table }}
                  />
                </div>
              </div>

              {/* Summary */}
              {result.summary && (
                <div className="bg-white rounded-3xl shadow-xl p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Summary</h3>
                  <p className="text-gray-700 leading-relaxed text-lg">{result.summary}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 py-8 text-center text-gray-600">
        <p>Powered by Langflow AI</p>
      </footer>
    </div>
  )
}
