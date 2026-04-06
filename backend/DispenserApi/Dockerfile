# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore dependencies before copying source so Docker layer caching is effective.
COPY ["DispenserApi.csproj", "."]
RUN dotnet restore "DispenserApi.csproj"

COPY . .
RUN dotnet publish "DispenserApi.csproj" \
      -c Release \
      -o /app/publish \
      /p:UseAppHost=false

# ── Stage 2: Runtime ──────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Non-root user for security hardening.
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

COPY --from=build /app/publish .

EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000

ENTRYPOINT ["dotnet", "DispenserApi.dll"]
