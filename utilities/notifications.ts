import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({

    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,

    shouldShowBanner: true, // show in banner (iOS)
    shouldShowList: true,   // show in notification center / list
  }),
});

export async function sendHabitReminderNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "⏰ Habit Hero",
      body: "Time to complete your habits!",
    },
    trigger: null, // immediate
  });
}


