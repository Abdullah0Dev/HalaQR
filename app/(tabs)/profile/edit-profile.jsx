import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Platform,
  Alert,
  FlatList,
  StyleSheet,
  Keyboard,
} from "react-native";
import { Link } from "expo-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Camera } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { useUser } from "../../../context";

const countries = [
  { name: "Egypt", dialCode: "20", code: "EG", flag: "🇪🇬" },
  { name: "Saudi Arabia", dialCode: "966", code: "SA", flag: "🇸🇦" },
  { name: "United Arab Emirates", dialCode: "971", code: "AE", flag: "🇦🇪" },
  { name: "Kuwait", dialCode: "965", code: "KW", flag: "🇰🇼" },
];

const EditProfileScreen = () => {
  const { t, i18n } = useTranslation();
  const { user, saveUserData, token } = useUser();
  const [firstName, setFirstName] = useState(user.f_name || "");
  const [lastName, setLastName] = useState(user.l_name || "");
  const [email, setEmail] = useState(user.email || "");
  const [emailError, setEmailError] = useState("");
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const isRTL = i18n.dir() === "rtl";

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
      },
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const getUserCountry = () => {
    if (!user.mobile_country_code) return countries[0];
    const country = countries.find((c) => c.code === user.mobile_country_code);
    return country || countries[0];
  };

  const [selectedCountry, setSelectedCountry] = useState(getUserCountry());

  const extractPhoneNumber = () => {
    if (!user.mobile) return "";
    return user.mobile.replace(user.dial_code || selectedCountry.dialCode, "");
  };

  const [phoneNumber, setPhoneNumber] = useState(extractPhoneNumber());
  const [phoneError, setPhoneError] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);

  // Email validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError(t("emailRequired"));
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError(t("invalidEmail"));
      return false;
    }
    setEmailError("");
    return true;
  };

  // Phone validation
  const validatePhone = (phone) => {
    if (!phone) {
      setPhoneError("");
      return true;
    }

    const phoneRegex = /^\d{7,15}$/;
    if (!phoneRegex.test(phone)) {
      setPhoneError(t("invalidPhone"));
      return false;
    }
    setPhoneError("");
    return true;
  };

  // Update validation state when inputs change
  useEffect(() => {
    const isEmailValid = validateEmail(email);
    const isPhoneValid = validatePhone(phoneNumber);
    setIsFormValid(isEmailValid && isPhoneValid);
  }, [email, phoneNumber]);

  const handleEmailChange = (text) => {
    setEmail(text);
    validateEmail(text);
  };

  const handlePhoneChange = (text) => {
    const cleanedText = text.replace(/[^\d]/g, "");
    setPhoneNumber(cleanedText);
    validatePhone(cleanedText);
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setModalVisible(false);
  };

  const CountrySelector = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalView}>
        <View style={styles.modalContent}>
          <Text style={styles.modalHeader}>Select Country</Text>
          <FlatList
            data={countries}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.countryItem}
                onPress={() => handleCountrySelect(item)}
              >
                <Text style={styles.countryFlag}>{item.flag}</Text>
                <Text style={styles.countryName}>{item.name}</Text>
                <Text style={styles.countryDialCode}>+{item.dialCode}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.closeModalButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.closeModalButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const uploadImage = async () => {
    if (!selectedImage) return null;

    const formData = new FormData();
    formData.append("image", {
      uri: selectedImage.uri,
      type: selectedImage.mimeType || "image/jpeg",
      name: selectedImage.fileName || "image.jpg",
    });

    try {
      const response = await axios.post(
        "https://hala-qr.jmintel.net/api/v1/image-upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data.data.file_name;
    } catch (error) {
      console.error("Image upload error:", error);
      Alert.alert("Error", "Failed to upload image");
      return null;
    }
  };

  const handleSaveProfile = async () => {
    if (!isFormValid) {
      Alert.alert(t("validationError"), t("pleaseFixErrors"));
      return;
    }

    try {
      const avatarUrl = selectedImage ? await uploadImage() : null;
      const formData = new FormData();
      formData.append("f_name", firstName);
      formData.append("l_name", lastName);
      formData.append("email", email);

      if (phoneNumber) {
        formData.append("mobile", selectedCountry.dialCode + phoneNumber);
        formData.append("mobile_country_code", selectedCountry.code);
        formData.append("dial_code", selectedCountry.dialCode);
      }

      if (avatarUrl) {
        formData.append("avatar", avatarUrl);
      }

      await axios.post(
        "https://hala-qr.jmintel.net/api/v1/user/update",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      saveUserData(
        {
          ...user,
          f_name: firstName,
          l_name: lastName,
          email,
          mobile: phoneNumber
            ? `${selectedCountry.dialCode}${phoneNumber}`
            : user.mobile,
          mobile_country_code: selectedCountry.code,
          dial_code: selectedCountry.dialCode,
          avatar: avatarUrl
            ? `https://hala-qr.jmintel.net/images/${avatarUrl}`
            : user.avatar,
        },
        token,
      );

      Alert.alert(t("Success"), t("profileUpdateSuccess"));
    } catch (error) {
      console.error(
        "Profile update error:",
        error.response?.data || error.message,
      );
      Alert.alert("Error", t("profileUpdateError"));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollViewContent,
            keyboardVisible && { paddingBottom: 100 },
          ]}
        >
          <View style={styles.header}>
            <Link href={"/profile"} style={styles.backButton}>
              <ArrowLeft size={24} color="#FFDA78" />
            </Link>
            <Text style={styles.headerTitle}>{t("editProfileTitle")}</Text>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveProfile}
            >
              <Text style={styles.saveButtonText}>{t("save")}</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.content, isRTL && styles.contentRTL]}>
            <View style={styles.profilePictureContainer}>
              <View style={styles.profilePictureWrapper}>
                <Image
                  source={
                    selectedImage
                      ? { uri: selectedImage.uri }
                      : user.avatar
                      ? { uri: user.avatar }
                      : require("../../../assets/images/user.png")
                  }
                  style={styles.profilePicture}
                />
                <TouchableOpacity
                  style={styles.cameraIconContainer}
                  onPress={pickImage}
                >
                  <Camera size={20} color="black" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.nameInputContainer}>
                <View style={styles.inputWrapper}>
                  <Text style={[styles.inputLabel, !isRTL && styles.textRTL]}>
                    {t("firstName")}
                  </Text>
                  <TextInput
                    style={[styles.textInput, isRTL && styles.textInputRTL]}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder={t("firstName")}
                    textAlign={isRTL ? "right" : "left"}
                  />
                </View>
                <View style={styles.inputWrapper}>
                  <Text style={[styles.inputLabel, !isRTL && styles.textRTL]}>
                    {t("lastName")}
                  </Text>
                  <TextInput
                    style={[styles.textInput, isRTL && styles.textInputRTL]}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder={t("lastName")}
                    textAlign={isRTL ? "right" : "left"}
                  />
                </View>
              </View>

              <View style={styles.emailContainer}>
                <Text style={[styles.inputLabel, !isRTL && styles.textRTL]}>
                  {t("email")}
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    isRTL && styles.textInputRTL,
                    emailError && styles.inputError,
                  ]}
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  placeholder={t("email")}
                  textAlign={isRTL ? "right" : "left"}
                />
                {emailError ? (
                  <Text style={styles.errorText}>{emailError}</Text>
                ) : null}
              </View>

              <View style={styles.mobileContainer}>
                <Text style={[styles.inputLabel, !isRTL && styles.textRTL]}>
                  {t("mobile")}
                </Text>
                <View
                  style={[
                    styles.mobileInputContainer,
                    isRTL && styles.mobileInputContainerRTL,
                    phoneError && styles.inputError,
                  ]}
                >
                  <TouchableOpacity
                    style={styles.countryCodeContainer}
                    onPress={() => setModalVisible(true)}
                  >
                    <Text style={styles.countryFlag}>
                      {selectedCountry.flag}
                    </Text>
                    <Text style={styles.countryDialCode}>
                      +{selectedCountry.dialCode}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.mobileInput, isRTL && styles.textInputRTL]}
                    value={phoneNumber}
                    onChangeText={handlePhoneChange}
                    keyboardType="phone-pad"
                    placeholder={t("phoneNumber")}
                    textAlign={isRTL ? "right" : "left"}
                  />
                </View>
                {phoneError ? (
                  <Text style={styles.errorText}>{phoneError}</Text>
                ) : null}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CountrySelector />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  inputError: {
    borderColor: "#ff4444",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  contentRTL: {
    direction: "rtl",
  },
  header: {
    backgroundColor: "#003B95",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  saveButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#FFDA78",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveButtonText: {
    color: "#FFDA78",
    fontSize: 16,
    fontWeight: "600",
  },
  profilePictureContainer: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 32,
  },
  profilePictureWrapper: {
    position: "relative",
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#f3f4f6",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FFDA78",
    borderRadius: 20,
    padding: 8,
    borderWidth: 2,
    borderColor: "white",
  },
  formContainer: {
    gap: 24,
  },
  nameInputContainer: {
    flexDirection: "row",
    gap: 16,
  },
  inputWrapper: {
    flex: 1,
  },
  inputLabel: {
    color: "#4B5563",
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "500",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#f9fafb",
  },
  textInputRTL: {
    textAlign: "right",
  },
  textRTL: {
    textAlign: "right",
  },
  emailContainer: {
    gap: 8,
  },
  mobileContainer: {
    gap: 8,
  },
  mobileInputContainer: {
    flexDirection: "row",
    gap: 8,
  },
  mobileInputContainerRTL: {
    flexDirection: "row-reverse",
  },
  countryCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 4,
  },
  countryFlag: {
    fontSize: 16,
  },
  countryDialCode: {
    fontSize: 16,
    color: "#4B5513",
  },
  mobileInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#f9fafb",
  },
  modalView: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
    color: "#003B95",
  },
  countryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  countryName: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: "#374151",
  },
  countryDialCode: {
    fontSize: 16,
    color: "#6B7280",
  },
  closeModalButton: {
    marginTop: 16,
    backgroundColor: "#003B95",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  closeModalButtonText: {
    color: "#FFDA78",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default EditProfileScreen;
