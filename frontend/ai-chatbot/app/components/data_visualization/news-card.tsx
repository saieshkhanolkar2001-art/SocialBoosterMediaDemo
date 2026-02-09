import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, Calendar } from "lucide-react"

type NewsItem = {
  title: string
  description?: string
  source?: string
  url?: string
  publishedAt?: string
  sentiment?: "positive" | "negative" | "neutral"
  ticker?: string
}

type NewsCardProps = {
  news: NewsItem
}

export function NewsCard({ news }: NewsCardProps) {
  const { title, description, source, url, publishedAt, sentiment, ticker } = news

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-chart-2 text-white"
      case "negative":
        return "bg-destructive text-destructive-foreground"
      case "neutral":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">{title}</CardTitle>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
        {description && <CardDescription className="line-clamp-2">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {source && (
            <Badge variant="outline" className="text-xs">
              {source}
            </Badge>
          )}
          {ticker && (
            <Badge variant="secondary" className="text-xs font-mono">
              {ticker}
            </Badge>
          )}
          {sentiment && (
            <Badge className={`text-xs ${getSentimentColor(sentiment)}`}>
              {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
            </Badge>
          )}
          {publishedAt && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
              <Calendar className="h-3 w-3" />
              {formatDate(publishedAt)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
