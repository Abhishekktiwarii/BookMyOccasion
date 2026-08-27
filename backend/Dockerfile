# Build context is the backend/ directory (Render Root Directory = backend).
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw

COPY src src
RUN ./mvnw -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app

RUN groupadd --system spring && useradd --system --gid spring --no-create-home spring \
    && mkdir -p target \
    && chown spring:spring /app target

COPY --from=build --chown=spring:spring /app/target/book-my-occasion-0.0.1-SNAPSHOT.jar target/book-my-occasion-0.0.1-SNAPSHOT.jar

USER spring
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "target/book-my-occasion-0.0.1-SNAPSHOT.jar"]
