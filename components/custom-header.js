import React from "react";
import { Text, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

const CustomHeader = ({ title }) => {
  const { i18n } = useTranslation();
  const isRTL = i18n.dir() === "rtl";

  return (
    <View style={[styles.headerContainer, isRTL && styles.rtlHeader]}>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: "#003b95",
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start", // Default to left alignment
  },
  rtlHeader: {
    alignItems: "flex-end", // Align to the right for RTL
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold", // From headerTitleStyle
    color: "#FFDA78", // From headerTintColor
  },
});

export default CustomHeader;
