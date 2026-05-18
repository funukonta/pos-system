# Build stage
FROM golang:1.22-alpine AS builder
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
# CGO_ENABLED=0: modernc.org/sqlite is pure Go — no CGO required
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o kasirku .

# Runtime stage
FROM alpine:3.20
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app

COPY --from=builder /app/kasirku .

EXPOSE 8080

ENV TZ=Asia/Jakarta
ENV GIN_MODE=release

CMD ["./kasirku"]
