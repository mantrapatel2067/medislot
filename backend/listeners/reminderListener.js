const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const startTs = new Date().toISOString();
    console.log(
      `[REMINDER] start ${startTs} - Sending SMS reminder for ${payload.appointmentNo} (${payload.doctorName}, ${new Date(payload.date).toISOString().slice(0, 10)} ${payload.timeSlot})`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const doneTs = new Date().toISOString();
    console.log(
      `[REMINDER] done ${doneTs} - SMS reminder sent for ${payload.appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()} - ${err.message}`);
  }
});
