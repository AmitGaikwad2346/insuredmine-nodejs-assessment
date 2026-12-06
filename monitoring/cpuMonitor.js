const startCpuMonitor = ({
  threshold = 70,
  intervalMs = 5000,
  consecutiveReadings = 3,
  onThresholdReached,
}) => {
  let previousCpu = process.cpuUsage();
  let previousTime = process.hrtime.bigint();

  let highCpuCount = 0;
  let restartTriggered = false;

  console.log("CPU monitoring started");
  console.log(`CPU threshold: ${threshold}%`);

  const interval = setInterval(() => {
    if (restartTriggered) return;

    const currentCpu = process.cpuUsage();
    const currentTime = process.hrtime.bigint();

    const cpuUsed =
      currentCpu.user -
      previousCpu.user +
      (currentCpu.system - previousCpu.system);

    const elapsedTime = Number(currentTime - previousTime) / 1000;

    const cpuPercentage = (cpuUsed / elapsedTime) * 100;

    previousCpu = currentCpu;
    previousTime = currentTime;

    console.log(`Node.js Process CPU Usage: ${cpuPercentage.toFixed(2)}%`);

    if (cpuPercentage >= threshold) {
      highCpuCount++;

      console.warn(
        `High CPU detected (${highCpuCount}/${consecutiveReadings})`,
      );
    } else {
      highCpuCount = 0;
    }

    if (highCpuCount >= consecutiveReadings) {
      restartTriggered = true;
      clearInterval(interval);

      console.error("CPU threshold exceeded consistently. Restart requested.");

      onThresholdReached();
    }
  }, intervalMs);

  return () => clearInterval(interval);
};

module.exports = { startCpuMonitor };
