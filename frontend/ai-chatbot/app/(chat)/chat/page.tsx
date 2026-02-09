import Link from "next/link"

export default function ChatIndexPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-xl p-8 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Chat</h1>
        <p className="mb-4 text-gray-600">No chat selected. Choose a chat thread or start a new one.</p>
        <div className="flex gap-3">
          <Link href="/" className="px-4 py-2 bg-blue-600 text-white rounded">
            Home
          </Link>
          <Link href="/assets" className="px-4 py-2 border rounded">
            Assets
          </Link>
        </div>
      </div>
    </div>
  )
}
