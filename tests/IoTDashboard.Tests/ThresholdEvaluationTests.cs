using IoTDashboard.Core.Models;
using Xunit;

namespace IoTDashboard.Tests;

public class ThresholdEvaluationTests
{
    [Theory]
    [InlineData(40.0, 15.0, 35.0, AlertType.TemperatureHigh)]
    [InlineData(10.0, 15.0, 35.0, AlertType.TemperatureLow)]
    [InlineData(25.0, 15.0, 35.0, null)] // No alert
    public void TemperatureThresholdEvaluation_ShouldReturnCorrectAlertType(
        double temperature, double min, double max, AlertType? expectedAlertType)
    {
        // Arrange
        var settings = new ThresholdSettings
        {
            TemperatureMin = min,
            TemperatureMax = max
        };

        // Act
        var alertType = EvaluateTemperatureThreshold(temperature, settings);

        // Assert
        Assert.Equal(expectedAlertType, alertType);
    }

    [Theory]
    [InlineData(90.0, 30.0, 80.0, AlertType.HumidityHigh)]
    [InlineData(20.0, 30.0, 80.0, AlertType.HumidityLow)]
    [InlineData(50.0, 30.0, 80.0, null)] // No alert
    public void HumidityThresholdEvaluation_ShouldReturnCorrectAlertType(
        double humidity, double min, double max, AlertType? expectedAlertType)
    {
        // Arrange
        var settings = new ThresholdSettings
        {
            HumidityMin = min,
            HumidityMax = max
        };

        // Act
        var alertType = EvaluateHumidityThreshold(humidity, settings);

        // Assert
        Assert.Equal(expectedAlertType, alertType);
    }

    [Theory]
    [InlineData(1200.0, 300.0, 1000.0, AlertType.Co2High)]
    [InlineData(200.0, 300.0, 1000.0, AlertType.Co2Low)]
    [InlineData(600.0, 300.0, 1000.0, null)] // No alert
    public void Co2ThresholdEvaluation_ShouldReturnCorrectAlertType(
        double co2Level, double min, double max, AlertType? expectedAlertType)
    {
        // Arrange
        var settings = new ThresholdSettings
        {
            Co2Min = min,
            Co2Max = max
        };

        // Act
        var alertType = EvaluateCo2Threshold(co2Level, settings);

        // Assert
        Assert.Equal(expectedAlertType, alertType);
    }

    [Fact]
    public void MultipleThresholdViolations_ShouldReturnMultipleAlerts()
    {
        // Arrange
        var telemetry = new TelemetryData
        {
            Temperature = 40.0, // Above max
            Humidity = 90.0,    // Above max
            Co2Level = 1200.0   // Above max
        };

        var settings = new ThresholdSettings
        {
            TemperatureMin = 15.0,
            TemperatureMax = 35.0,
            HumidityMin = 30.0,
            HumidityMax = 80.0,
            Co2Min = 300.0,
            Co2Max = 1000.0
        };

        // Act
        var alerts = EvaluateAllThresholds(telemetry, settings);

        // Assert
        Assert.Equal(3, alerts.Count);
        Assert.Contains(alerts, a => a.Type == AlertType.TemperatureHigh);
        Assert.Contains(alerts, a => a.Type == AlertType.HumidityHigh);
        Assert.Contains(alerts, a => a.Type == AlertType.Co2High);
    }

    [Fact]
    public void NoThresholdViolations_ShouldReturnNoAlerts()
    {
        // Arrange
        var telemetry = new TelemetryData
        {
            Temperature = 25.0, // Within range
            Humidity = 50.0,    // Within range
            Co2Level = 600.0    // Within range
        };

        var settings = new ThresholdSettings
        {
            TemperatureMin = 15.0,
            TemperatureMax = 35.0,
            HumidityMin = 30.0,
            HumidityMax = 80.0,
            Co2Min = 300.0,
            Co2Max = 1000.0
        };

        // Act
        var alerts = EvaluateAllThresholds(telemetry, settings);

        // Assert
        Assert.Empty(alerts);
    }

    // Helper methods to simulate threshold evaluation logic
    private static AlertType? EvaluateTemperatureThreshold(double temperature, ThresholdSettings settings)
    {
        if (temperature > settings.TemperatureMax)
            return AlertType.TemperatureHigh;
        if (temperature < settings.TemperatureMin)
            return AlertType.TemperatureLow;
        return null;
    }

    private static AlertType? EvaluateHumidityThreshold(double humidity, ThresholdSettings settings)
    {
        if (humidity > settings.HumidityMax)
            return AlertType.HumidityHigh;
        if (humidity < settings.HumidityMin)
            return AlertType.HumidityLow;
        return null;
    }

    private static AlertType? EvaluateCo2Threshold(double co2Level, ThresholdSettings settings)
    {
        if (co2Level > settings.Co2Max)
            return AlertType.Co2High;
        if (co2Level < settings.Co2Min)
            return AlertType.Co2Low;
        return null;
    }

    private static List<AlertType> EvaluateAllThresholds(TelemetryData telemetry, ThresholdSettings settings)
    {
        var alerts = new List<AlertType>();

        var tempAlert = EvaluateTemperatureThreshold(telemetry.Temperature, settings);
        if (tempAlert.HasValue) alerts.Add(tempAlert.Value);

        var humidityAlert = EvaluateHumidityThreshold(telemetry.Humidity, settings);
        if (humidityAlert.HasValue) alerts.Add(humidityAlert.Value);

        var co2Alert = EvaluateCo2Threshold(telemetry.Co2Level, settings);
        if (co2Alert.HasValue) alerts.Add(co2Alert.Value);

        return alerts;
    }
}
