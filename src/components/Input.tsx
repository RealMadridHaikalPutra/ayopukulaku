// Ultra-simple Input component to fix focus jumping
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Theme } from '../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  isPassword?: boolean;
}

const InputComponent: React.FC<InputProps> = (props) => {
  const { label, error, isPassword = false, style, ...textInputProps } = props;
  const [showPassword, setShowPassword] = useState(false);
  
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      
      <View style={styles.inputContainer}>
        <TextInput
          {...textInputProps}
          style={[styles.input, style]}
          secureTextEntry={isPassword && !showPassword}
          placeholderTextColor={Theme.colors.mediumGray}
          selectionColor={Theme.colors.primary}
          underlineColorAndroid="transparent"
        />
        
        {isPassword ? (
          <TouchableOpacity
            style={styles.passwordButton}
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={0.7}
          >
            <Text style={styles.passwordText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
      
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      
      <View style={styles.inputContainer}>
        <TextInput
          {...textInputProps}
          style={[styles.input, style]}
          secureTextEntry={isPassword && !showPassword}
          placeholderTextColor={Theme.colors.mediumGray}
          selectionColor={Theme.colors.primary}
          underlineColorAndroid="transparent"
        />
        
        {isPassword ? (
          <TouchableOpacity
            style={styles.passwordButton}
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={0.7}
          >
            <Text style={styles.passwordText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
      
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  passwordButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  passwordText: {
    fontSize: 14,
    color: Theme.colors.primary,
    fontWeight: '600',
  },
  error: {
    fontSize: 12,
    color: Theme.colors.error,
    marginTop: 4,
  },
});

export const Input = InputComponent;