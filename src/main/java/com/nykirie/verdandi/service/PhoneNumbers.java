package com.nykirie.verdandi.service;

import com.google.i18n.phonenumbers.NumberParseException;
import com.google.i18n.phonenumbers.PhoneNumberUtil;
import com.google.i18n.phonenumbers.Phonenumber;

import java.util.Optional;

public final class PhoneNumbers {

    private static final PhoneNumberUtil PHONE_NUMBER_UTIL = PhoneNumberUtil.getInstance();

    private PhoneNumbers() {

    }

    public static Optional<String> toE164(String typed) {
        Phonenumber.PhoneNumber parsedNumber;
        try {
            parsedNumber = PHONE_NUMBER_UTIL.parse(typed, "BG");
        } catch (NumberParseException e) {
            return Optional.empty();
        }
        if (!PHONE_NUMBER_UTIL.isValidNumber(parsedNumber)) {
            return Optional.empty();
        }
        String formatted = PHONE_NUMBER_UTIL.format(parsedNumber, PhoneNumberUtil.PhoneNumberFormat.E164);
        return Optional.of(formatted);
    }

}
