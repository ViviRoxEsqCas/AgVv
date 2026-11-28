/**
 * ============================================================================
 * HORARIO DEL CHAT (js/schedule.js)
 * ============================================================================
 * Una "noche" empieza a las 20:00 y termina a las 03:00 del día siguiente,
 * siempre según America/La_Paz, sin importar la zona del dispositivo.
 */
window.ScheduleModule = (() => {
  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };

  const config = () => window.DESKTOP_DATA.schedule;

  // Minutos transcurridos desde la hora de inicio (cruza la medianoche).
  function offsetOf(hhmm) {
    return (toMinutes(hhmm) - toMinutes(config().inicio) + 1440) % 1440;
  }

  function parts(date) {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: config().zonaHoraria,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    return Object.fromEntries(format.formatToParts(date).map(p => [p.type, p.value]));
  }

  function now() {
    const current = parts(new Date());
    const time = `${current.hour}:${current.minute}`;
    const offset = offsetOf(time);
    // Restar el tiempo transcurrido da la fecha en que empezó la noche.
    const start = parts(new Date(Date.now() - offset * 60000));
    return {
      time,
      offset,
      night: `${start.year}-${start.month}-${start.day}`,
      isOpen: offset < offsetOf(config().fin)
    };
  }

  return { now, offsetOf };
})();
