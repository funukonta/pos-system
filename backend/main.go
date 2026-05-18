package main

import (
	"log"
	"os"

	"github.com/warung_lia/kasirku/internal/db"
	"github.com/warung_lia/kasirku/internal/router"
)

func main() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./kasirku.db"
	}

	database, err := db.Connect(dbPath)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer database.Close()

	if err := db.Migrate(database); err != nil {
		log.Fatal("Migration failed:", err)
	}

	if err := db.Seed(database); err != nil {
		log.Fatal("Seed failed:", err)
	}

	r := router.New(database)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("KasirKu POS running on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}
