import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { House, UserPlus } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';

export default function AuthCover({ registration = false }: { registration?: boolean }) {
    const Icon = registration ? UserPlus : House;
    return (
        <View style={styles.cover}>
            <Image accessible={false} source={require('../../../assets/images/home-interior.jpg')}
                style={styles.photo} resizeMode="cover" />
            <LinearGradient colors={['rgba(9,28,23,0.94)', 'rgba(9,28,23,0.32)']}
                start={{ x: 0, y: 0.7 }} end={{ x: 1, y: 0.2 }}
                style={[styles.overlay, registration && styles.compact]}>
                <View style={styles.logo}><Icon size={22} color={COLORS.white} strokeWidth={1.8} /></View>
                <Text accessibilityRole="header" style={styles.title}>{registration ? 'Tạo tài khoản' : 'Smart Home'}</Text>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    photo: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
    cover: { overflow: 'hidden', backgroundColor: COLORS.deep, borderRadius: 23 },
    overlay: { minHeight: 168, padding: 18, justifyContent: 'flex-end', gap: 10 },
    compact: { minHeight: 135 },
    logo: { width: 39, height: 39, backgroundColor: 'rgba(255,255,255,0.17)', borderRadius: 12,
        alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 28, fontWeight: '800', color: COLORS.white, letterSpacing: -0.6 },
});
