# What the app has to do

I describe the app through the visits it has to support, because most of the decisions in the
code come from what happens in the less comfortable ones.

## Someone checks a city before a trip

They write the first letters of the name and the matches appear by themselves. Italy has several
towns called San Giovanni, so every match also says where it is and how many people live there.
Once they pick one, they see the temperature, the perceived one, the sky, the wind and the
humidity of this moment, followed by a week of highs and lows.

## They send the page to a friend

The friend opens the link and lands on the same town, on a device that has never seen the app.
If the link was cut or mistyped, the page says that the place does not exist and suggests
searching for it.

## They come back every morning

The towns they care about are one click away from the home page, with no registration. The list
is the same in all the open tabs. When the browser refuses to store it, the app says so and keeps
the list until the tab is closed.

## The train enters a tunnel

The request fails, the reason is on screen and a button repeats it. Until an answer comes, the
page keeps its shape with grey placeholders. If the traveller has changed town in the meantime,
the answer for the previous one is thrown away.

## A station has no reading

Some values are simply not available for some places. The app shows a dash, since a zero would be
read as a real measurement.

## They do not use a mouse, or do not see the screen

Everything above is possible with the keyboard alone, and a screen reader hears what changes on
the page. The same pages fit a phone held in one hand.

## Out of scope

Accounts, notifications, maps, historical data and languages other than English.
