#!/bin/bash
# usage: tut-server.sh <dbname> [fresh]   -- runs the API on :4100 against <dbname>
cd "C:/Users/KUSHJI/Documents/Harshita/Shekhawati Impex/app - SI/server"
export DATABASE_URL="$(grep '^DATABASE_URL' .env | cut -d= -f2- | tr -d '"' | sed "s/shekhawati_erp/$1/")"
if [ "$2" = fresh ]; then npx prisma migrate deploy >/dev/null 2>&1 && SEED_ESSENTIALS_ONLY=true node prisma/seed/index.js >/dev/null 2>&1 && echo "seeded $1"; fi
PORT=4100 CLIENT_ORIGIN=http://localhost:5176 exec node src/index.js
