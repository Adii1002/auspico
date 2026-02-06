#!/bin/bash

# Fix auth() calls in all API routes
cd /Users/aditya.kamble@iqvia.com/cafe

echo "Fixing auth() async calls..."

# Array of files to fix
files=(
  "src/app/api/owner/cafes/[cafeId]/route.ts"
  "src/app/api/owner/cafes/[cafeId]/menu/route.ts"
  "src/app/api/owner/cafes/[cafeId]/analytics/route.ts"
  "src/app/api/owner/cafes/[cafeId]/ai/generate-menu/route.ts"
  "src/app/api/owner/cafes/[cafeId]/ai/generate-offers/route.ts"
  "src/app/api/owner/cafes/[cafeId]/ai/marketing-caption/route.ts"
  "src/app/api/admin/cafes/route.ts"
  "src/app/api/admin/metrics/route.ts"
  "src/app/api/admin/feature-flags/route.ts"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    # Use sed with a different delimiter to avoid issues with paths
    sed -i '' 's/const { userId } = auth();/const session = await auth();\n    const userId = session?.userId;/g' "$file"
    echo "✓ Fixed $file"
  fi
done

echo "Done fixing auth() calls!"
