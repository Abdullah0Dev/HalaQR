import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import CustomHeader from "../../../components/custom-header";
import { commonOptions } from "../../../config";

export default function ProfileLayout() {
  const { t } = useTranslation();
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => <CustomHeader title={t("messages")} />, // Use custom header
          ...commonOptions,
        }}
      />
    </Stack>
  );
}
