FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["NyayaVerse.IdentityService.csproj", "services/NyayaVerse.IdentityService/"]
COPY ["../../shared/NyayaVerse.SharedKernel/NyayaVerse.SharedKernel.csproj", "shared/NyayaVerse.SharedKernel/"]
RUN dotnet restore "services/NyayaVerse.IdentityService/NyayaVerse.IdentityService.csproj"
COPY . .
WORKDIR "/src/services/NyayaVerse.IdentityService"
RUN dotnet build "NyayaVerse.IdentityService.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "NyayaVerse.IdentityService.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "NyayaVerse.IdentityService.dll"]
