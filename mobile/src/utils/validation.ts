
export function validateEmail(
    email: string
): string | undefined {

    const value = email.trim();

    if (!value) {
        return 'Vui lòng nhập email';
    }

    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regex.test(value)) {
        return 'Email không hợp lệ';
    }

    if (value.length > 255) {
        return 'Email quá dài';
    }

    return undefined;
}

export function validatePassword(
    password: string
): string | undefined {

    if (!password) {
        return 'Vui lòng nhập mật khẩu';
    }

    if (password.length < 8) {
        return 'Mật khẩu phải có ít nhất 8 ký tự';
    }

    // bcrypt giới hạn 72 byte UTF-8
    const bytes = Array.from(password).reduce(
        (total, char) => {
            const code = char.codePointAt(0)!;

            return total + (
                code <= 0x7F ? 1 :
                code <= 0x7FF ? 2 :
                code <= 0xFFFF ? 3 : 4
            );
        },
        0
    );

    if (bytes > 72) {
        return 'Mật khẩu không được vượt quá 72 byte';
    }

    return undefined;
}

export function validateFullName(
    fullName: string
): string | undefined {

    const value = fullName.trim();

    if (!value) {
        return 'Vui lòng nhập họ và tên';
    }

    if (value.length < 2) {
        return 'Họ tên phải có ít nhất 2 ký tự';
    }

    if (value.length > 100) {
        return 'Họ tên không được vượt quá 100 ký tự';
    }

    return undefined;
}

export function validatePhone(
    phone: string
): string | undefined {

    const value = phone.trim();

    // Số điện thoại không bắt buộc
    if (!value) return undefined;

    const regex = /^\+?[0-9]{9,15}$/;

    if (!regex.test(value)) {
        return 'Số điện thoại không hợp lệ';
    }

    return undefined;
}

export function validateConfirmPassword(
    password: string,
    confirmPassword: string
): string | undefined {

    if (!confirmPassword) {
        return 'Vui lòng xác nhận mật khẩu';
    }

    if (password !== confirmPassword) {
        return 'Mật khẩu xác nhận không khớp';
    }

    return undefined;
}
