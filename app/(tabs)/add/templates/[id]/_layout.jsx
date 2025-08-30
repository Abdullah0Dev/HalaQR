import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import CustomHeader from "../../../../../components/custom-header";
import { commonOptions } from "../../../../../config";

export default function TemplatesLayout() {
  const { t } = useTranslation();

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => <CustomHeader title={t("customizeEvent")} />,
          ...commonOptions,
        }}
      />
      <Stack.Screen
        name="event-details"
        options={{
          headerTitle: () => <CustomHeader title={t("eventDetailsTitle")} />,
          animation: "slide_from_right",
          ...commonOptions,
        }}
      />
      <Stack.Screen
        name="add-contacts"
        options={{
          headerTitle: () => <CustomHeader title={t("addContacts")} />,
          animation: "slide_from_right",
          ...commonOptions,
        }}
      />
      <Stack.Screen
        name="event-preview"
        options={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      />
    </Stack>
  );
}
