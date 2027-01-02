import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { go } from '@/components/navigation';
import { color, font } from '@/components/theme';
import { Icon, T } from '@/components/ui';
import { isGlobal } from '@/data/access';
import { answerQuestion } from '@/data/assistant';
import { useDemo } from '@/data/demo-context';
import { id } from '@/data/time';

type Exchange = { id: string; question: string; response: ReturnType<typeof answerQuestion> };

export default function AssistantPageScreen() {
  const { community, data, role, scope } = useDemo();
  const insets = useSafeAreaInsets();
  const history = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewportHeight = useRef(0);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const suggestions = isGlobal(scope)
    ? ['¿Qué avisos urgentes hay?', '¿Cómo reservo la pista de pádel?', '¿Cuál es el saldo de la comunidad?']
    : ['¿Cuándo es la próxima junta?', '¿Qué encuestas están abiertas?', '¿Cómo están mis recibos?'];

  function ask(value: string) {
    const question = value.trim();
    if (!question) return;
    setExchanges(current => [...current, { id: id(), question, response: answerQuestion(question, data, scope, role) }]);
    setQuery('');
  }

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <View style={styles.history}>
    <ScrollView ref={history} style={[styles.history, !exchanges.length && styles.hiddenHistory]}
      pointerEvents={exchanges.length ? 'auto' : 'none'}
      accessibilityElementsHidden={!exchanges.length}
      importantForAccessibility={exchanges.length ? 'auto' : 'no-hide-descendants'}
      bounces={false} alwaysBounceVertical={false}
      scrollEnabled={exchanges.length > 0}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.historyContent}
      keyboardShouldPersistTaps="handled"
      onLayout={event => { viewportHeight.current = event.nativeEvent.layout.height; }}
      onContentSizeChange={(_, height) => {
        if (exchanges.length > 1 && viewportHeight.current > 0 && height > viewportHeight.current) {
          history.current?.scrollToEnd({ animated: true });
        }
      }}>
    {exchanges.map(exchange => <View key={exchange.id} style={styles.exchange}>
        <View style={styles.question}><T>{exchange.question}</T></View>
        <View style={styles.answer}>
          <View style={styles.markSmall}><Icon name="zap" size={17} tint={color.green} /></View>
          <View style={styles.answerText}>
            <T>{exchange.response.text}</T>
            {exchange.response.links.map((link, index) => <Pressable key={`${link.title}-${index}`}
              accessibilityRole="link" onPress={() => go(link.feature, link.id)} style={styles.link}>
              <Icon name="arrow-up-right" size={15} tint={color.green} />
              <T variant="small" tint={color.green} style={{ flexShrink: 1 }}>{link.title}</T>
            </Pressable>)}
          </View>
        </View>
      </View>)}
    </ScrollView>
    {!exchanges.length && <SafeAreaView edges={['top']} style={styles.welcomeArea}>
      <View style={styles.welcome}>
        <View style={styles.mark}><Icon name="zap" size={25} tint={color.green} /></View>
        <T variant="heading" style={styles.center}>¿En qué puedo ayudarte?</T>
        <T tint={color.muted} style={styles.center}>{community.name}</T>
        {!focused && <View style={styles.suggestions}>
          {suggestions.map(value => <Pressable key={value} accessibilityRole="button" onPress={() => ask(value)} style={styles.suggestion}>
            <T style={styles.center}>{value}</T>
            <View style={styles.suggestionIcon}><Icon name="arrow-up-right" size={17} tint={color.muted} /></View>
          </Pressable>)}
        </View>}
      </View>
    </SafeAreaView>}
    </View>
    <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.inputBar}>
        <TextInput accessibilityLabel="Consulta" placeholder="Escribe una pregunta…" placeholderTextColor={color.subtle}
          value={query} onChangeText={setQuery} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          multiline maxLength={350} style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar consulta" disabled={!query.trim()}
          onPress={() => ask(query)} style={[styles.send, !query.trim() && styles.disabled]}>
          <Icon name="arrow-up" size={21} tint={color.white} />
        </Pressable>
      </View>
    </View>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  history: { flex: 1 },
  historyContent: { paddingHorizontal: 18, paddingVertical: 18, gap: 23 },
  hiddenHistory: { ...StyleSheet.absoluteFill, opacity: 0 },
  welcomeArea: { flex: 1, paddingHorizontal: 18 },
  welcome: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 20 },
  mark: { width: 52, height: 52, borderRadius: 26, backgroundColor: color.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  center: { textAlign: 'center' },
  suggestions: { alignSelf: 'stretch', gap: 9, marginTop: 20 },
  suggestion: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 36, borderRadius: 16, backgroundColor: color.white, borderWidth: 1, borderColor: color.border },
  suggestionIcon: { position: 'absolute', right: 14 },
  exchange: { gap: 16 },
  question: { alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: color.mint, borderRadius: 19, paddingHorizontal: 15, paddingVertical: 10 },
  answer: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  markSmall: { width: 32, height: 32, borderRadius: 16, backgroundColor: color.mint, alignItems: 'center', justifyContent: 'center' },
  answerText: { flex: 1, gap: 8, paddingTop: 3 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  composer: { paddingHorizontal: 16, paddingTop: 8 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 7, paddingLeft: 15, borderRadius: 25, borderWidth: 1, borderColor: color.border, backgroundColor: color.white },
  input: { flex: 1, maxHeight: 120, minHeight: 36, paddingVertical: 8, color: color.text, fontFamily: font.medium, fontSize: 15 },
  send: { width: 36, height: 36, borderRadius: 18, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.45 },
});
