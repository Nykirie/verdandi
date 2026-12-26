package com.nykirie.verdandi.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class PhoneNumbersTest {

    @ParameterizedTest
    @CsvSource({
        "0888 123 456,     +359888123456",
        "0888-123-456,     +359888123456",
        "+359 888 123 456, +359888123456",
        "00359888123456,   +359888123456",
        "02 987 6543,      +35929876543",
        "+44 7400 123456,  +447400123456"
    })
    void toE164_returnsTheInternationalForm(String typed, String expected) {
        assertThat(PhoneNumbers.toE164(typed)).contains(expected);
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "abc", "123", "0888", "+359 888 123 456 789 000"})
    void toE164_whenItIsNotAPhoneNumber_returnsEmpty(String typed) {
        assertThat(PhoneNumbers.toE164(typed)).isEmpty();
    }
}
