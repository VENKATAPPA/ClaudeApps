FROM mcr.microsoft.com/dotnet/aspnet:9.0-alpine AS base
WORKDIR /app
EXPOSE 8083
RUN addgroup -S nyayaone && adduser -S nyayaone -G nyayaone

FROM mcr.microsoft.com/dotnet/sdk:9.0-alpine AS build
WORKDIR /src
COPY ["src/NyayaOne.EvidenceService.csproj", "src/"]
RUN dotnet restore "src/NyayaOne.EvidenceService.csproj"
COPY . .
RUN dotnet publish "src/NyayaOne.EvidenceService.csproj" \
    -c Release -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
RUN chown -R nyayaone:nyayaone /app
USER nyayaone
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
    CMD wget -qO- http://localhost:8083/health/ready || exit 1
ENTRYPOINT ["dotnet", "NyayaOne.EvidenceService.dll"]
