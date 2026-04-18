document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Form Switching Logic ---
    const switchLinks = document.querySelectorAll('.auth-switch');
    const authViews = document.querySelectorAll('.auth-view');

    switchLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');

            // Remove active class from all views
            authViews.forEach(view => {
                view.classList.remove('active');
            });

            // Add active class to target view
            const targetView = document.getElementById(targetId);
            if (targetView) {
                targetView.classList.add('active');
            }
        });
    });

    // --- 2. Password Visibility Toggle ---
    const toggleBtns = document.querySelectorAll('.toggle-password');
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const input = this.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                this.classList.replace('ri-eye-off-line', 'ri-eye-line');
            } else {
                input.type = 'password';
                this.classList.replace('ri-eye-line', 'ri-eye-off-line');
            }
        });
    });

    // Handle Tabs (Email / Phone) Switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const formType = btn.getAttribute('data-form'); // login or register
            const targetMethod = btn.getAttribute('data-target'); // email or phone

            // visually update tabs in that form
            document.querySelectorAll(`.tab-btn[data-form="${formType}"]`).forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Hide/Show inputs
            if (formType === 'login') {
                document.getElementById('login-email-group').style.display = targetMethod === 'email' ? 'block' : 'none';
                document.getElementById('login-phone-group').style.display = targetMethod === 'phone' ? 'block' : 'none';
            } else {
                document.getElementById('reg-email-group').style.display = targetMethod === 'email' ? 'block' : 'none';
                document.getElementById('reg-phone-group').style.display = targetMethod === 'phone' ? 'block' : 'none';
            }
        });
    });

    // Handle Auth form submissions (Transition to OTP)
    let currentAuthMethod = 'email'; // keep track of what they login with to display nicely

    function initiateOTP(e) {
        e.preventDefault();
        const activeFormId = e.target.id; // 'form-login' or 'form-register'
        const formType = activeFormId === 'form-login' ? 'login' : 'register';

        if (formType === 'register') {
            const check = document.getElementById('reg-seller-checkbox');
            if (check) {
                localStorage.setItem('lumiere_role', check.checked ? 'seller' : 'buyer');
            }
        } else {
            if (!localStorage.getItem('lumiere_role')) localStorage.setItem('lumiere_role', 'buyer');
        }

        // determine which active tab is selected for that form
        const activeTab = document.querySelector(`.tab-btn.active[data-form="${formType}"]`);
        if (activeTab) {
            currentAuthMethod = activeTab.getAttribute('data-target'); // 'email' or 'phone'
        }

        // Show the OTP View smoothly
        document.querySelectorAll('.auth-view').forEach(view => view.classList.remove('active'));
        document.getElementById('otp-view').classList.add('active');

        // Update the display text for OTP
        document.getElementById('otp-target-method').textContent = currentAuthMethod;

        // Auto focus first OTP box
        const otpBoxes = document.querySelectorAll('.otp-box');
        if (otpBoxes.length > 0) Object.values(otpBoxes)[0].focus();
    }

    // Attach to Login & Register
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');
    if (loginForm) loginForm.addEventListener('submit', initiateOTP);
    if (registerForm) registerForm.addEventListener('submit', initiateOTP);

    // Password visibility toggle
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const group = btn.closest('.input-group');
            if (!group) return;
            const input = group.querySelector('input');
            const icon = btn.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('ri-eye-line');
                icon.classList.add('ri-eye-off-line');
            } else {
                input.type = 'password';
                icon.classList.remove('ri-eye-off-line');
                icon.classList.add('ri-eye-line');
            }
        });
    });

    // Handle OTP Box Auto-Advance & Pastes
    const otpBoxes = document.querySelectorAll('.otp-box');
    otpBoxes.forEach((box, index) => {
        box.addEventListener('input', (e) => {
            if (e.target.value.length > 1) { // Stop mobile keyboards injecting whole words
                e.target.value = e.target.value[0];
            }
            if (e.target.value !== '' && index < otpBoxes.length - 1) {
                otpBoxes[index + 1].focus();
            }
        });
        box.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                otpBoxes[index - 1].focus();
            }
        });
        box.addEventListener('paste', (e) => {
            const pastedData = (e.clipboardData || window.clipboardData).getData('text');
            const chars = pastedData.slice(0, otpBoxes.length).split('');
            chars.forEach((char, i) => {
                const targetBox = otpBoxes[index + i];
                if (targetBox) {
                    targetBox.value = char;
                    if (index + i < otpBoxes.length - 1) {
                        otpBoxes[index + i + 1].focus();
                    }
                }
            });
            e.preventDefault();
        });
    });

    // Verify OTP logic
    const otpForm = document.getElementById('otp-form');
    if (otpForm) {
        otpForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // collect OTP
            let otpStr = "";
            otpBoxes.forEach(b => otpStr += b.value);

            if (otpStr.length === 4) {
                // Add button animation
                const btn = otpForm.querySelector('button[type="submit"]');
                btn.textContent = 'Verifying...';

                setTimeout(() => {
                    const r = localStorage.getItem('lumiere_role');
                    window.location.href = r === 'seller' ? 'seller.html' : 'store.html';
                }, 1000);
            } else {
                alert("Please enter the full 4 digit code.");
            }
        });
    }

    // Resend BTN mock up
    const resendBtn = document.getElementById('resend-btn');
    if (resendBtn) {
        resendBtn.addEventListener('click', (e) => {
            e.preventDefault();
            resendBtn.textContent = 'Code Sent!';
            resendBtn.style.color = 'var(--success)';
            setTimeout(() => {
                resendBtn.textContent = 'Resend Code';
                resendBtn.style.color = 'var(--primary)';
            }, 3000);
        });
    }

});
