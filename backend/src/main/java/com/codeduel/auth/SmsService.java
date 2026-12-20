 package com.codeduel.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

// Sends the reset code by SMS. No provider is connected yet: in dev mode the code goes to the log.
// Later, a real provider (Twilio, MSG91) replaces the body of send().
@Service
public class SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsService.class);

    private final boolean devLogOtp;

    public SmsService(@Value("${mail.dev-log-otp:false}") boolean devLogOtp) {
        this.devLogOtp = devLogOtp;
    }

    // Returns true if the SMS was accepted (or logged in dev mode)
    public boolean send(String phone, String text) {
        if (devLogOtp) {
            log.info("DEV SMS to={} text={}", phone, text);
            return true;
        }
        log.warn("SMS provider not connected. Reset SMS not sent to {}.", phone);
        return false;
    }
}