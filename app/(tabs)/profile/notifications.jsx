import React, { useState, useEffect } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useUser } from "../../../context";
import { Link } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { TouchableOpacity } from "react-native";

export default function NotificationsScreen() {
  const { t, i18n } = useTranslation();
  const { token } = useUser();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotificationSettings();
  }, []);

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch(
        "https://hala-qr.jmintel.net/api/v1/user/get-notifications-settings",
        {
          headers: {
            "Accept-Language": i18n.language,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();
      if (data.status && data.data.notifications_settings) {
        setNotifications(data.data.notifications_settings);
      }
    } catch (error) {
      console.error("Failed to fetch notification settings:", error);
    }
  };

  const updateNotificationSettings = async (key, isActive) => {
    try {
      const validKey =
        key === "notify_rsvp" || key === "notify_activities" ? key : null;

      if (!validKey) {
        throw new Error(
          `Invalid key: ${key}. Expected "notify_rsvp" or "notify_activities".`,
        );
      }
      console.log("key", key);

      const response = await fetch(
        "https://hala-qr.jmintel.net/api/v1/user/update-notifications-settings",
        {
          method: "POST",
          headers: {
            "Accept-Language": i18n.language,
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            notify_rsvp:
              key === "notify_rsvp"
                ? isActive
                : notifications.find((n) => n.key === "notify_rsvp").is_active,
            notify_activities:
              key === "notify_activities"
                ? isActive
                : notifications.find((n) => n.key === "notify_activities")
                    .is_active,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Server responded with status ${response.status}: ${errorText}`,
        );
      }

      const data = await response.json();
      console.log("data", data.data.user.notifications_settings);
      if (data.status) {
        // Update local state if needed
        const updatedNotifications = notifications.map((notification) =>
          notification.key === validKey
            ? { ...notification, is_active: isActive }
            : notification,
        );
        setNotifications(updatedNotifications);
      } else {
        console.error("Failed to update notification settings:", data.message);
      }
    } catch (error) {
      console.error("Failed to update notification settings:", error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Link href={"/profile"} style={styles.backButton}>
          <ArrowLeft size={24} color="#FFDA78" />
        </Link>
        <Text style={styles.headerTitle}>{t("Notifications")}</Text>
      </View>

      <View style={styles.optionsContainer}>
        {notifications.map(({ key, text, hint, is_active }, index) => (
          <View key={index} style={styles.option}>
            <View style={styles.textContainer}>
              <Text style={styles.title}>{text}</Text>
              {hint ? <Text style={styles.subtitle}>{hint}</Text> : null}
            </View>
            <Switch
              value={is_active}
              onValueChange={(value) => updateNotificationSettings(key, value)}
              thumbColor={is_active ? "#FFF" : "#f4f3f4"}
              trackColor={{ false: "#767577", true: "#007BFF" }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#003B95",
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
    padding: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerRTL: {
    flexDirection: "row-reverse",
  },
  headerTitle: {
    color: "#FFDA78",
    fontSize: 20,
    fontWeight: "600",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  optionsContainer: {
    width: "91.6667%",
    alignSelf: "center",
    padding: 16,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  textContainer: {
    width: "80%",
  },
  title: {
    color: "#000000",
    fontSize: 18,
  },
  subtitle: {
    color: "#6B7280",
  },
});
