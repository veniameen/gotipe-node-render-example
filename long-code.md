# Did the PDF cut off the code?

Find FINISH at the end of the long string. Then check which two rows
meet at the page break. Their numbers should be consecutive.

```js
const label = "BEGIN001002003004005006007008009010011012013014015016017018019020021022023024025026027028029030031032033034035036037038039040041042043044045046047048049050051052053054055056057058059060061062063064FINISH";
const rows = [
  "row-01",
  "row-02",
  "row-03",
  "row-04",
  "row-05",
  "row-06",
  "row-07",
  "row-08",
  "row-09",
  "row-10",
  "row-11",
  "row-12",
  "row-13",
  "row-14",
  "row-15",
  "row-16",
  "row-17",
  "row-18",
  "row-19",
  "row-20",
  "row-21",
  "row-22",
  "row-23",
  "row-24",
  "row-25",
  "row-26",
  "row-27",
  "row-28",
  "row-29",
  "row-30",
  "row-31",
  "row-32",
  "row-33",
  "row-34",
  "row-35",
  "row-36",
  "row-37",
  "row-38",
  "row-39",
  "row-40",
  "row-41",
  "row-42",
  "row-43",
  "row-44",
  "row-45",
  "row-46",
  "row-47",
  "row-48",
  "row-49",
  "row-50",
  "row-51",
  "row-52",
];
console.log(label, rows.length);
```

After the code block. You should see all 52 rows.
