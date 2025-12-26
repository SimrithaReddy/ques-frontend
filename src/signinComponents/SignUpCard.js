import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiCard from '@mui/material/Card';
// import Checkbox from '@mui/material/Checkbox';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
// import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { styled, ThemeProvider, createTheme } from '@mui/material/styles';
// import ForgotPassword from './ForgotPassword';
import { SitemarkIcon } from './CustomIcons';
import axios from 'axios';
import { commonData } from '../utils/commonData';
import { useNavigate } from 'react-router-dom';

// ✅ FIXED THEME - Supports applyStyles('dark')
const theme = createTheme({
    colorSchemes: {
        light: true,
        dark: true,
    },
});

const Card = styled(MuiCard)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'center',
    width: '100%',
    padding: theme.spacing(4),
    gap: theme.spacing(2),
    boxShadow:
        'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
    [theme.breakpoints.up('sm')]: {
        width: '450px',
    },
    ...theme.applyStyles('dark', {
        boxShadow:
            'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
    }),
}));

export default function SignUpCard() {
    const navigate = useNavigate();

    const [emailError, setEmailError] = React.useState(false);
    const [emailErrorMessage, setEmailErrorMessage] = React.useState('');
    const [passwordError, setPasswordError] = React.useState(false);
    const [userData, setUserData] = React.useState({});
    const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');
    //   const [open, setOpen] = React.useState(false);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');

    //   const handleClose = () => {
    //     setOpen(false);
    //   };

    // ✅ FIXED: Proper controlled form validation
    const validateInputs = () => {
        let isValid = true;

        if (!email || !/\S+@\S+\.\S+/.test(email)) {
            setEmailError(true);
            setEmailErrorMessage('Please enter a valid email address.');
            isValid = false;
        } else {
            setEmailError(false);
            setEmailErrorMessage('');
        }

        if (!password || password.length < 6) {
            setPasswordError(true);
            setPasswordErrorMessage('Password must be at least 6 characters long.');
            isValid = false;
        } else {
            setPasswordError(false);
            setPasswordErrorMessage('');
        }

        return isValid;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateInputs()) return;

        const bodyData = {
            email,
            pswd: password
        };

        console.log('Submit data:', bodyData);

        try {
            const res = await axios.post(`${commonData.apiBAseUrl}signup`, bodyData);
            const dataRes = res?.data;
            const { status, message, data } = dataRes;

            console.log(dataRes, "dataRes>>>>>>>>>");

            if (status !== 200) {
                alert(`${message}`);
            } else {
                localStorage.setItem("userData", JSON.stringify(data));
                setUserData(data);
                navigate("/dashboard");
            }
        } catch (err) {
            alert(`${err.message}`);
        }
    };

    console.log(userData, "userData>>>>>>>>>");

    return (
        <ThemeProvider theme={theme}>
            <Card variant="outlined">
                <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
                    <SitemarkIcon />
                </Box>
                <Typography
                    component="h1"
                    variant="h4"
                    sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}
                >
                    Sign up
                </Typography>
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    noValidate
                    sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 2 }}
                >
                    <FormControl>
                        <FormLabel htmlFor="email">Email</FormLabel>
                        <TextField
                            error={emailError}
                            helperText={emailErrorMessage}
                            id="email"
                            type="email"
                            name="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            autoComplete="email"
                            autoFocus
                            required
                            fullWidth
                            variant="outlined"
                            color={emailError ? 'error' : 'primary'}
                        />
                    </FormControl>

                    <FormControl>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <FormLabel htmlFor="password">Password</FormLabel>
                        </Box>
                        <TextField
                            error={passwordError}
                            helperText={passwordErrorMessage}
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            required
                            fullWidth
                            variant="outlined"
                            color={passwordError ? 'error' : 'primary'}
                        />
                    </FormControl>

                    {/* <FormControlLabel
            control={<Checkbox value="remember" color="primary" />}
            label="Remember me"
          />
           */}
                    {/* <ForgotPassword open={open} handleClose={handleClose} /> */}

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                    >
                        Sign up
                    </Button>

                    <Typography sx={{ textAlign: 'center' }}>
                        Already have an account?{' '}
                        <Link
                            component="button"
                            variant="body2"
                            sx={{ alignSelf: 'center', p: 0 }}
                            onClick={() => navigate('/')}
                            type="button"
                        >
                            Sign in
                        </Link>
                    </Typography>
                </Box>
            </Card>
        </ThemeProvider>
    );
}
