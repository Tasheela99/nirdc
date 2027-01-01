const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#^()/])[A-Za-z\d@$!%*?&.#^()/]{8,}$/;

const PASSWORD_REQUIREMENTS_MESSAGE =
    'Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character.';

const validatePasswordStrength = (password) => {
    if (typeof password !== 'string') return false;
    return STRONG_PASSWORD_REGEX.test(password);
};

module.exports = {
    STRONG_PASSWORD_REGEX,
    PASSWORD_REQUIREMENTS_MESSAGE,
    validatePasswordStrength,
};
