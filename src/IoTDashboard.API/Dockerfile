# Use the official .NET 8 runtime as base image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Use the official .NET 8 SDK for building
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project files
COPY ["src/IoTDashboard.API/IoTDashboard.API.csproj", "src/IoTDashboard.API/"]
COPY ["src/IoTDashboard.Core/IoTDashboard.Core.csproj", "src/IoTDashboard.Core/"]
COPY ["src/IoTDashboard.Infrastructure/IoTDashboard.Infrastructure.csproj", "src/IoTDashboard.Infrastructure/"]

# Restore dependencies
RUN dotnet restore "src/IoTDashboard.API/IoTDashboard.API.csproj"

# Copy all source code
COPY . .

# Build the application
WORKDIR "/src/src/IoTDashboard.API"
RUN dotnet build "IoTDashboard.API.csproj" -c Release -o /app/build

# Publish the application
FROM build AS publish
RUN dotnet publish "IoTDashboard.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final stage
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Set environment variables
ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://+:80

ENTRYPOINT ["dotnet", "IoTDashboard.API.dll"]
