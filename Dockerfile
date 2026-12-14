# Single-image deployment: the Vite SPA is built, copied onto Spring Boot's
# classpath, and served by the same process as the API.
#
# One origin is the point. Split across two hosts the browser treats the SPA
# and the API as cross-site and withholds the DEVPILOT_SESSION cookie, so
# sign-in succeeds and every call after it is a 401. Same origin also means no
# CORS and no second container to pay for.
#
# Local development is unaffected: `npm run dev` still proxies to :8080.

# ---- 1. Build the SPA -------------------------------------------------------
FROM node:22-alpine AS client
WORKDIR /client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
# api.js falls back to http://localhost:8080 when this is unset, which would be
# baked into the bundle. Empty means every request is relative to this origin.
ENV VITE_API_URL=""
RUN npm run build

# ---- 2. Build the backend with the SPA inside it ----------------------------
FROM maven:3.9-eclipse-temurin-17 AS server
WORKDIR /app
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=client /client/dist/ ./src/main/resources/static/
RUN mvn -B -q clean package -DskipTests

# ---- 3. Runtime -------------------------------------------------------------
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --create-home --uid 10001 devpilot
COPY --from=server /app/target/*.jar app.jar
USER devpilot
# application.properties pins server.port=8080; Railway injects its own $PORT,
# and a system property overrides the file.
ENTRYPOINT ["sh", "-c", "exec java -XX:MaxRAMPercentage=75 -Dserver.port=${PORT:-8080} -jar app.jar"]
