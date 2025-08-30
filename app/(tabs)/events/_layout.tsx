import CustomHeader from "@/components/custom-header";
import { commonOptions } from "@/config";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

export default function ProfileLayout() {
  const { t } = useTranslation();
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => <CustomHeader title={t("events")} />, // Use custom header
          ...commonOptions,
        }}
      />
    </Stack>
  );
}
