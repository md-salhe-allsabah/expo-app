import React, { useState } from "react";
import { TextInput, TextInputProps, View, Pressable, Text } from "react-native";
import { useColorScheme } from "nativewind";

export type InputType = "text" | "email" | "password" | "number" | "phone";

type CommonTextInputProps = Pick<
  TextInputProps,
  | "value"
  | "defaultValue"
  | "onChangeText"
  | "placeholder"
  | "onFocus"
  | "onBlur"
  | "onSubmitEditing"
  | "returnKeyType"
  | "submitBehavior"
  | "editable"
  | "maxLength"
  | "autoFocus"
>;

export interface OnboardingInputProps extends CommonTextInputProps {
  /** Ref forwarded to the underlying TextInput */
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
  type?: InputType;
  className?: string;
  showPasswordToggle?: boolean;
  renderToggleIcon?: (isVisible: boolean) => React.ReactNode;
  inputProps?: TextInputProps;
}

const typePresets: Record<InputType, Partial<TextInputProps>> = {
  text: {
    keyboardType: "default",
    autoCapitalize: "sentences",
  },
  email: {
    keyboardType: "email-address",
    autoCapitalize: "none",
    autoCorrect: false,
    textContentType: "emailAddress",
    autoComplete: "email",
  },
  password: {
    autoCapitalize: "none",
    autoCorrect: false,
    textContentType: "password",
    autoComplete: "password",
  },
  number: {
    keyboardType: "number-pad",
  },
  phone: {
    keyboardType: "phone-pad",
    textContentType: "telephoneNumber",
    autoComplete: "tel",
    maxLength: 10,
  },
};

export function FormInput({
  ref, // 👈 Destructure ref
  type = "text",
  className = "",
  showPasswordToggle = true,
  renderToggleIcon,
  inputProps,
  value,
  defaultValue,
  onChangeText,
  maxLength,
  ...props
}: OnboardingInputProps) {
  const { colorScheme } = useColorScheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");

  const isDark = colorScheme === "dark";
  const cursorHex = isDark ? "#d4d4d8" : "#3f3f46";

  const resolvedMaxLength =
    maxLength ?? inputProps?.maxLength ?? typePresets[type].maxLength;

  const currentValue = value !== undefined ? value : internalValue;
  const hasText = currentValue.length > 0;

  const isPasswordType = type === "password";
  const shouldSecureText = isPasswordType && !isPasswordVisible;

  const handleChangeText = (rawText: string) => {
    let nextText = rawText;

    if (type === "phone" || type === "number") {
      nextText = nextText.replace(/\D/g, "");
    }

    if (resolvedMaxLength !== undefined) {
      nextText = nextText.slice(0, resolvedMaxLength);
    }

    if (value === undefined) {
      setInternalValue(nextText);
    }

    if (nextText.length === 0) {
      setIsPasswordVisible(false);
    }

    onChangeText?.(nextText);
  };

  return (
    <View
      className={`w-full h-12 flex-row items-center rounded-lg bg-neutral-300 dark:bg-neutral-700 px-4 ${className}`}
    >
      <TextInput
        ref={ref} // 👈 Forward ref to TextInput
        autoFocus={false}
        cursorColor={cursorHex}
        selectionColor={cursorHex}
        {...typePresets[type]}
        {...inputProps}
        {...props}
        maxLength={resolvedMaxLength}
        value={currentValue}
        onChangeText={handleChangeText}
        secureTextEntry={shouldSecureText}
        className="flex-1 h-full text-lg font-normal text-neutral-900 dark:text-neutral-100 py-0 placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
      />

      {isPasswordType && showPasswordToggle && hasText && (
        <Pressable
          onPress={() => setIsPasswordVisible((prev) => !prev)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
          className="ml-2 justify-center items-center"
        >
          {renderToggleIcon ? (
            renderToggleIcon(isPasswordVisible)
          ) : (
            <Text className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
              {isPasswordVisible ? "Hide" : "Show"}
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

export default FormInput;
