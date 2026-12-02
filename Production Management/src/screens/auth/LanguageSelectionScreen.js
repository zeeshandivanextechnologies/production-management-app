import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/appTheme';
import { setAppLanguage } from '../../i18n';

export default function LanguageSelectionScreen({ navigation }) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const [selected, setSelected] = useState(i18n.language || 'en');

  const handleContinue = async () => {
    await setAppLanguage(selected);
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="translate" size={40} color={COLORS.primary} />
        </View>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
          Select Language / भाषा चुनें
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          You can change this anytime from Settings
        </Text>
      </View>

      <View style={styles.cards}>
        <TouchableOpacity onPress={() => setSelected('hi')} activeOpacity={0.8}>
          <Surface
            style={[styles.langCard, selected === 'hi' && styles.selectedCard]}
            elevation={2}
          >
            <Text variant="titleLarge" style={[styles.langTitle, { color: theme.colors.onSurface }]}>
              हिंदी (Hindi)
            </Text>
            <Text style={[styles.langSub, { color: theme.colors.onSurfaceVariant }]}>डिफ़ॉल्ट भाषा</Text>
          </Surface>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setSelected('en')} activeOpacity={0.8}>
          <Surface
            style={[styles.langCard, selected === 'en' && styles.selectedCard]}
            elevation={2}
          >
            <Text variant="titleLarge" style={[styles.langTitle, { color: theme.colors.onSurface }]}>
              English
            </Text>
            <Text style={[styles.langSub, { color: theme.colors.onSurfaceVariant }]}>Default English</Text>
          </Surface>
        </TouchableOpacity>
      </View>

      <Button
        mode="contained"
        contentStyle={styles.btnContent}
        style={styles.btn}
        onPress={handleContinue}
      >
        {t('common.continue')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  cards: {
    gap: 14,
    marginBottom: 28,
  },
  langCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: COLORS.primary,
    backgroundColor: '#EFF6FF',
  },
  langTitle: {
    fontWeight: '700',
    color: COLORS.text,
  },
  langSub: {
    color: COLORS.textSecondary,
    marginTop: 2,
    fontSize: 13,
  },
  btn: {
    borderRadius: 10,
  },
  btnContent: {
    height: 48,
  },
});
