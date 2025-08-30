import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  Pressable,
  StyleSheet,
  I18nManager,
  Alert,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import DateTimePicker from "@react-native-community/datetimepicker";
import DropDownPicker from "react-native-dropdown-picker";
import { Link } from "expo-router";
import { useStudio } from "../../../../../components/studio/context";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

const EventDetailsForm = () => {
  const { t, i18n } = useTranslation();
  const { state, setInvitationDetails } = useStudio();
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState({
    start_date: false,
    start_time: false,
    end_date: false,
    end_time: false,
  });
  const [open, setOpen] = useState(false);
  const [zIndex, setZIndex] = useState(0);

  // Force RTL layout for Arabic
  const isRTL = i18n.dir() === "rtl";
  I18nManager.forceRTL(isRTL);

  const validateForm = () => {
    const newErrors = {};

    // Validate title
    if (!state.invitation.details.title?.trim()) {
      newErrors.title = t("eventDetails.errorTitleRequired");
    }

    // Validate start date and time
    if (!state.invitation.details.startDate) {
      newErrors.startDate = t("eventDetails.errorStartDateRequired");
    }
    if (!state.invitation.details.startTime) {
      newErrors.startTime = t("eventDetails.errorStartTimeRequired");
    }

    // Validate end date and time
    if (!state.invitation.details.endDate) {
      newErrors.endDate = t("eventDetails.errorEndDateRequired");
    }
    if (!state.invitation.details.endTime) {
      newErrors.endTime = t("eventDetails.errorEndTimeRequired");
    }

    // Validate date logic
    if (
      state.invitation.details.startDate &&
      state.invitation.details.endDate
    ) {
      const startDateTime = new Date(
        new Date(state.invitation.details.startDate).setHours(
          new Date(state.invitation.details.startTime || Date.now()).getHours(),
          new Date(
            state.invitation.details.startTime || Date.now(),
          ).getMinutes(),
        ),
      );
      const endDateTime = new Date(
        new Date(state.invitation.details.endDate).setHours(
          new Date(state.invitation.details.endTime || Date.now()).getHours(),
          new Date(state.invitation.details.endTime || Date.now()).getMinutes(),
        ),
      );

      if (endDateTime <= startDateTime) {
        newErrors.dateLogic = t("eventDetails.errorEndDateBeforeStart");
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNavigation = () => {
    if (validateForm()) {
      router.push({
        pathname: `/add/templates/${state.designId}/event-preview`,
        params: { id: "new" },
      });
    } else {
      Alert.alert(
        t("eventDetails.validationError"),
        t("eventDetails.pleaseFixErrors"),
      );
    }
  };

  const showPicker = (pickerType) => {
    setShowDatePicker((prev) => ({ ...prev, [pickerType]: true }));
  };

  const hidePicker = (pickerType) => {
    setShowDatePicker((prev) => ({ ...prev, [pickerType]: false }));
  };

  const getInitialDate = (dateField) => {
    const date = state.invitation.details[dateField];
    return date ? new Date(date) : new Date();
  };

  const handleConfirmDate = (event, date, fieldType, hidePickerType) => {
    if (date) {
      setInvitationDetails({
        [fieldType]: date.toISOString(),
      });
      setErrors((prev) => ({ ...prev, [fieldType]: null, dateLogic: null }));
      hidePicker(hidePickerType);
    }
  };

  const updateField = (field, value) => {
    setInvitationDetails({
      [field]: value,
    });
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const toggleHideGuestList = () => {
    setInvitationDetails({
      hideGuestList: !state.invitation.details.hideGuestList,
    });
  };

  const renderError = (fieldName) => {
    if (errors[fieldName]) {
      return <Text style={styles.errorText}>{errors[fieldName]}</Text>;
    }
    return null;
  };

  return (
    <KeyboardAwareScrollView
      style={[styles.container, { direction: i18n.dir() }]}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>
          {t("eventDetails.eventTitle")} *
        </Text>
        <TextInput
          value={state.invitation.details.title}
          onChangeText={(text) => updateField("title", text)}
          placeholder={t("eventDetails.enterEventTitle")}
          style={[
            styles.input,
            { textAlign: isRTL ? "right" : "left" },
            errors.title && styles.inputError,
          ]}
        />
        {renderError("title")}

        <View style={[styles.dropdownSection, { zIndex: 1000 }]}>
          <Text style={styles.sectionTitle}>{t("eventDetails.eventType")}</Text>
          <DropDownPicker
            open={open}
            value={state.invitation.details.type}
            items={[
              { label: t("eventTypes.conference"), value: "conference" },
              { label: t("eventTypes.webinar"), value: "webinar" },
              { label: t("eventTypes.workshop"), value: "workshop" },
            ]}
            setOpen={(isOpen) => {
              setOpen(isOpen);
              setZIndex(isOpen ? 1000 : 0);
            }}
            setValue={(callback) => {
              const value = callback(state.invitation.details.type);
              updateField("type", value);
            }}
            placeholder={t("eventDetails.selectEventType")}
            style={styles.dropdown}
            containerStyle={styles.dropdownContainer}
            listMode="SCROLLVIEW"
            dropDownDirection={isRTL ? "TOP" : "BOTTOM"}
          />
        </View>

        <View style={[styles.formSection, { zIndex: zIndex ? -1 : 0 }]}>
          <Text style={styles.sectionTitle}>
            {t("eventDetails.eventDescription")}
          </Text>
          <TextInput
            value={state.invitation.details.description}
            onChangeText={(text) => updateField("description", text)}
            placeholder={t("eventDetails.writeEventDescription")}
            multiline
            numberOfLines={4}
            style={[
              styles.multilineInput,
              { textAlign: isRTL ? "right" : "left" },
            ]}
          />

          <Text style={styles.sectionTitle}>
            {t("eventDetails.eventTiming")} *
          </Text>
          {renderError("dateLogic")}
          <View
            style={[
              styles.dateTimeContainer,
              isRTL && { flexDirection: "row-reverse" },
            ]}
          >
            <Pressable
              style={[
                styles.dateTimePressable,
                errors.startDate && styles.inputError,
              ]}
              onPress={() => showPicker("start_date")}
            >
              <Text
                style={[
                  styles.dateTimeText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {state.invitation.details.startDate
                  ? new Date(
                      state.invitation.details.startDate,
                    ).toLocaleDateString()
                  : t("eventDetails.selectDate")}
              </Text>
            </Pressable>
            {showDatePicker.start_date && (
              <DateTimePicker
                value={getInitialDate("startDate")}
                mode="date"
                display="default"
                onChange={(event, date) =>
                  handleConfirmDate(event, date, "startDate", "start_date")
                }
              />
            )}
            <Pressable
              style={[
                styles.dateTimePressable,
                errors.startTime && styles.inputError,
              ]}
              onPress={() => showPicker("start_time")}
            >
              <Text
                style={[
                  styles.dateTimeText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {state.invitation.details.startTime
                  ? new Date(
                      state.invitation.details.startTime,
                    ).toLocaleTimeString()
                  : t("eventDetails.selectTime")}
              </Text>
            </Pressable>
            {showDatePicker.start_time && (
              <DateTimePicker
                value={getInitialDate("startTime")}
                mode="time"
                display="default"
                onChange={(event, date) =>
                  handleConfirmDate(event, date, "startTime", "start_time")
                }
              />
            )}
          </View>
          {renderError("startDate") || renderError("startTime")}

          <View
            style={[
              styles.dateTimeContainer,
              isRTL && { flexDirection: "row-reverse" },
            ]}
          >
            <Pressable
              style={[
                styles.dateTimePressable,
                errors.endDate && styles.inputError,
              ]}
              onPress={() => showPicker("end_date")}
            >
              <Text
                style={[
                  styles.dateTimeText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {state.invitation.details.endDate
                  ? new Date(
                      state.invitation.details.endDate,
                    ).toLocaleDateString()
                  : t("eventDetails.selectDate")}
              </Text>
            </Pressable>
            {showDatePicker.end_date && (
              <DateTimePicker
                value={getInitialDate("endDate")}
                mode="date"
                display="default"
                onChange={(event, date) =>
                  handleConfirmDate(event, date, "endDate", "end_date")
                }
              />
            )}
            <Pressable
              style={[
                styles.dateTimePressable,
                errors.endTime && styles.inputError,
              ]}
              onPress={() => showPicker("end_time")}
            >
              <Text
                style={[
                  styles.dateTimeText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {state.invitation.details.endTime
                  ? new Date(
                      state.invitation.details.endTime,
                    ).toLocaleTimeString()
                  : t("eventDetails.selectTime")}
              </Text>
            </Pressable>
            {showDatePicker.end_time && (
              <DateTimePicker
                value={getInitialDate("endTime")}
                mode="time"
                display="default"
                onChange={(event, date) =>
                  handleConfirmDate(event, date, "endTime", "end_time")
                }
              />
            )}
          </View>
          {renderError("endDate") || renderError("endTime")}

          <Text style={styles.sectionTitle}>{t("eventDetails.location")}</Text>
          <TextInput
            value={state.invitation.details.location}
            onChangeText={(text) => updateField("location", text)}
            placeholder={t("eventDetails.location")}
            style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
          />

          <Text style={styles.sectionTitle}>{t("eventDetails.hostedBy")}</Text>
          <TextInput
            value={state.invitation.details.hostedBy}
            onChangeText={(text) => updateField("hostedBy", text)}
            placeholder={t("eventDetails.enterHostName")}
            style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
          />

          <View style={styles.guestOptionsContainer}>
            <Text style={styles.sectionTitle}>
              {t("eventDetails.guestOptions")}
            </Text>
            <View
              style={[
                styles.switchContainer,
                isRTL && { flexDirection: "row-reverse" },
              ]}
            >
              <Text
                style={[
                  styles.switchText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("eventDetails.hideGuestList")}
              </Text>
              <Switch
                value={state.invitation.details.hideGuestList}
                onValueChange={toggleHideGuestList}
              />
            </View>
          </View>

          <View style={styles.nextButtonContainer}>
            <Pressable style={styles.nextButton} onPress={handleNavigation}>
              <Text style={styles.nextButtonText}>
                {t("eventDetails.nextPreview")}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: "#EF4444",
    marginBottom: 8,
  },
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  contentContainer: {
    flexGrow: 1,
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  dropdownSection: {
    marginBottom: 16,
  },
  formSection: {
    position: "relative",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4B5563",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  multilineInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    minHeight: 100,
  },
  dropdown: {
    borderColor: "#D1D5DB",
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  dateTimeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  dateTimePressable: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    padding: 12,
    borderRadius: 8,
    width: "48%",
  },
  dateTimeText: {
    color: "#6B7280",
  },
  guestOptionsContainer: {
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 16,
  },
  switchContainer: {
    flexDirection: "row",
    width: "80%",
    justifyContent: "center",
    alignItems: "center",
  },
  switchText: {
    marginRight: 8,
    color: "#4B5563",
    flex: 1,
  },
  nextButtonContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  nextButton: {
    backgroundColor: "#1E40AF",
    padding: 16,
    width: "100%",
    borderRadius: 8,
    alignItems: "center",
  },
  nextButtonText: {
    textAlign: "center",
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
  },
});

export default EventDetailsForm;
