import React, { useEffect, useState } from "react";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Prayers from "./Prayers";
import img5 from "./1.jpeg";
import img2 from "./2.jpg";
import img4 from "./3.jpg";
import img3 from "./4.jpg";
import img1 from "./5.jpg";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import axios from "axios";
import moment from "moment";
import "moment/min/locales";
moment.locale("ar");
export default function Main() {
  const [nextPrayerIndex, setNextPrayerIndex] = useState(2);
  const [remainingTime, setRemainingTime] = useState("");
  const prayersArray = [
    { key: "Fajr", displayName: "الفجر" },
    { key: "Dhuhr", displayName: "الظهر" },
    { key: "Asr", displayName: "العصر" },
    { key: "Sunset", displayName: "المغرب" },
    { key: "Isha", displayName: "العشاء" },
  ];
  const [date, setDate] = useState("");
  const [selectCity, setSelectCity] = useState({
    displayName: "القدس",
    apiName: "Jerusalem",
  });
  const avilableCities = [
    {
      displayName: "القدس",
      apiName: "Jerusalem",
    },
    {
      displayName: "جنين",
      apiName: "Jenin",
    },
    {
      displayName: "خانيونس",
      apiName: "Khan Yunis",
    },

  ];
  const [timings, setTimings] = useState({
    Fajr: "",
    Dhuhr: "",
    Asr: "",
    Sunset: "",
    Isha: "",
  });

  const getTimings = async () => {
    const response = await axios.get(
      `https://api.aladhan.com/v1/timingsByCity?country=PS&city=${selectCity.apiName}`
    );
    setTimings(response.data.data.timings);
  };
  useEffect(() => {
    getTimings();
  }, [selectCity]);
  useEffect(() => {
    let interval = setInterval(() => {
      setupCountdownTimer();
    }, 1000);

    setDate(moment().format("Do MMMM YYYY | h:mm"));

    return () => {
      clearInterval(interval);
    };
  }, [timings]);
  const setupCountdownTimer = () => {
    const momentNow = moment();

    let prayerIndex = 2;

    if (
      momentNow.isAfter(moment(timings["Fajr"], "hh:mm")) &&
      momentNow.isBefore(moment(timings["Dhuhr"], "hh:mm"))
    ) {
      prayerIndex = 1;
    } else if (
      momentNow.isAfter(moment(timings["Dhuhr"], "hh:mm")) &&
      momentNow.isBefore(moment(timings["Asr"], "hh:mm"))
    ) {
      prayerIndex = 2;
    } else if (
      momentNow.isAfter(moment(timings["Asr"], "hh:mm")) &&
      momentNow.isBefore(moment(timings["Sunset"], "hh:mm"))
    ) {
      prayerIndex = 3;
    } else if (
      momentNow.isAfter(moment(timings["Sunset"], "hh:mm")) &&
      momentNow.isBefore(moment(timings["Isha"], "hh:mm"))
    ) {
      prayerIndex = 4;
    } else {
      prayerIndex = 0;
    }

    setNextPrayerIndex(prayerIndex);

    const nextPrayerObject = prayersArray[prayerIndex];
    const nextPrayerTime = timings[nextPrayerObject.key];
    const nextPrayerTimeMoment = moment(nextPrayerTime, "hh:mm");

    let remainingTime = moment(nextPrayerTime, "hh:mm").diff(momentNow);

    if (remainingTime < 0) {
      const midnightDiff = moment("23:59:59", "hh:mm:ss").diff(momentNow);
      const fajrToMidnightDiff = nextPrayerTimeMoment.diff(
        moment("00:00:00", "hh:mm:ss")
      );

      const totalDiffernce = midnightDiff + fajrToMidnightDiff;

      remainingTime = totalDiffernce;
    }
    const durationRemainingTime = moment.duration(remainingTime);

    setRemainingTime(
      `${durationRemainingTime.hours()} : ${durationRemainingTime.minutes()} : ${durationRemainingTime.seconds()}`
    );
  };
  const handleCityChange = (event) => {
    const cityObject = avilableCities.find((city) => {
      return city.apiName == event.target.value;
    });
    setSelectCity(cityObject);
  };
  return (
    <Container maxWidth="md" style={{}}>
      <Grid container spacing={2}>
        <Grid size={6}>
          <h6>{date}</h6>
          <h2>{selectCity.displayName}</h2>
        </Grid>
        <Grid size={6}>
          <h6>متبقي حتى صلاة {prayersArray[nextPrayerIndex].displayName}</h6>
          <h2>{remainingTime}</h2>
        </Grid>
      </Grid>
      <Divider style={{ backgroundColor: "white", opacity: "0.3" }} />
      <Stack display="flex" justifyContent="space-around" direction="row">
        <Prayers name="الفجر" time={timings.Fajr} image={img1} />
        <Prayers name="الظهر" time={timings.Dhuhr} image={img2} />
        <Prayers name="العصر" time={timings.Asr} image={img3} />
        <Prayers name="المغرب" time={timings.Sunset} image={img4} />
        <Prayers name="العشاء" time={timings.Isha} image={img5} />
      </Stack>
      <Stack display="flex" justifyContent="center" direction="row">
        <FormControl style={{ width: "20%", marginTop: "20px" }}>
          <InputLabel style={{ color: "white" }} id="select-label">
            المدينة
          </InputLabel>
          <Select
            style={{ color: "white" }}
            labelId="select-label"
            onChange={handleCityChange}
          >
            {avilableCities.map((city) => {
              return (
                <MenuItem value={city.apiName} key={city.apiName}>
                  {city.displayName}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      </Stack>
    </Container>
  );
}
