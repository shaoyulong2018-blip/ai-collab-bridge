'use strict';

const descriptions = {
  1: 'The lake stretches east from the 1912 dam. The original granite dam, built in 1884, usually lies underwater nearby.',
  2: 'Climb through the pines to look down on the western bays from between the boulders.',
  3: 'Walk from the gazebo to the water for a view of granite boulders reflected against a backdrop of pine trees.',
  4: 'The Time Bandit pirate ship sails from Holloway’s Marina. You can also ask about boat rentals and fishing trips here.',
  5: 'Follow the Pine Knot Trail uphill from Aspen Glen Picnic Area toward Grand View Point for views from the ridge.',
  6: 'Take the chairlift up, then use the hand brake to control your speed as the sled winds downhill.',
  7: 'Start at Pine Knot Avenue and Village Drive for a stroll past shops and restaurants. Look for the lights after dark in winter.',
  8: 'Pick up a map and ask about local events, hiking trails and weather at the corner of Pine Knot Avenue and Big Bear Boulevard.',
  9: 'Board Miss Liberty at Pine Knot Marina for a narrated paddlewheel cruise around the lake. The trip takes about 90 minutes.',
  10: 'Take a lakeside break after exploring the Village. The park has a playground, picnic shelters, sports courts and restrooms.',
  11: 'Ski or snowboard in winter. In summer, take the Scenic Sky Chair for a view of the lake and valley.',
  12: 'Meet rescued wildlife and learn how the zoo cares for injured and orphaned animals, including those unable to return to the wild.',
  13: 'Play nine holes among the pines at about 7,000 feet. This par-35 course offers views of the surrounding ridges.',
  14: 'Head to Moonridge for skiing and snowboarding. Check the trail map and open lifts before choosing a run.',
  15: 'Go snow tubing on the east side of the lake. Warm-weather activities include go-karts and a ropes course.',
  16: 'Enter from the south end of the causeway. Watch waterbirds among the reeds and look west for sunset over the mountains.',
  17: 'From the north end of the causeway, follow the paved lakeside path west toward the observatory. The main stretch is about 2.5 miles each way.',
  18: 'Explore the forest on a 1.5-mile loop with 16 stops about local plants, rocks and wildlife.',
  19: 'Picnic under the junipers, follow the gravel path to the shore or join the Alpine Pedal Path.',
  20: 'Explore the forest exhibits with children, then walk the half-mile nature loop behind the building.',
  21: 'Climb from the north shore toward the Pacific Crest Trail. Look back for views of the lake and ski runs across the water.',
  22: 'Camp near the paved lakeside trail and explore the north shore by bike. The campground has no direct boat launch.',
  23: 'Look for the white dome on the water and the narrow causeway connecting it to the north shore.',
  24: 'Stop by the bay in Fawnskin for views of the docks and mountain ridges. Picnic facilities and restrooms are available.'
};

const tips = {
  1: 'View the dam from open public areas. Stop only where parking is permitted. Interior tours are unavailable.',
  2: 'Use the trailhead lot. Roadside parking is prohibited here. Check conditions before a snowy hike.',
  3: 'Parking is first come, first served. Check launch permits and inspection rules before bringing a boat.',
  4: 'Confirm winter sailings before leaving. Miss Liberty departs from a different marina at stop 09.',
  5: 'A valid parking pass is required. Print the online day pass with its QR code and display it in your vehicle.',
  6: 'Check weather and ride rules before visiting. Riders under 36 inches cannot ride. Children 36–48 inches must ride with a ticketed adult.',
  7: 'Explore on foot without a reservation. Special events may require tickets. Stop 08 has local information.',
  8: 'Check holiday hours before visiting.',
  9: 'Check Book Tours for departures. Cruises usually pause in November for winter. Meadow Park is nearby.',
  10: 'Ask ahead about group shelters and check seasonal swim beach hours separately.',
  11: 'Choose a ticket valid at Snow Summit. Snow Valley Only tickets are not valid here. Check parking and night sessions separately.',
  12: 'Closed on Christmas Day. Snow may delay opening or close the zoo. Check the day’s notice before leaving.',
  13: 'The course operates seasonally. Confirm the opening date and choose an available tee time.',
  14: 'Choose a ticket valid at Bear Mountain. Snow Valley Only tickets are not valid here. The golf clubhouse has a different address.',
  15: 'Check session times. Tubers must be at least 36 inches tall. Each child 36–42 inches tall needs a ticketed adult companion.',
  16: 'Stay on open sections of the boardwalk, give birds space and park only in designated areas.',
  17: 'Cyclists should yield to walkers. Some picnic areas along the route require a parking pass.',
  18: 'Pick up a trail guide at the entrance. Display a valid forest parking pass.',
  19: 'Bring a valid forest parking pass. The lot usually closes from December to early April.',
  20: 'The center is usually closed Tuesdays and Wednesdays. Check the calendar for holiday hours and guided walks.',
  21: 'Expect a sustained climb. The trailhead requires a valid forest parking pass.',
  22: 'The campground usually closes in winter. Check all nights of your stay and confirm your tent or RV will fit.',
  23: 'Each visitor needs a reservation for a scheduled tour. At other times, view the observatory from the public shore.',
  24: 'Include Fawnskin in your map search to avoid the coastal city of Dana Point. Check posted parking signs.'
};

const routes = [
  {
    name: 'First day at Big Bear',
    intro: 'Spend half a day heading east along the south shore, finishing at the marsh for sunset.',
    stops: ['Photograph the boulders and their reflections.', 'Browse the shops and have lunch on Pine Knot Avenue.', 'Rest on the grass by the lake.', 'Watch the sunset from an open section of the boardwalk.']
  },
  {
    name: 'Little forest explorers',
    intro: 'Start with wildlife rescue stories, then cross the causeway to look for pinecones and animal tracks on the north shore.',
    stops: ['Check zoo hours before setting out.', 'Walk a short stretch of the lakeside path.', 'Check the center’s opening days and find the nature loop behind it.']
  },
  {
    name: 'A winter day on the slopes',
    intro: 'Spend the day at Snow Summit and the evening in the Village. Bear Mountain is another option for snowboarders.',
    stops: ['Choose your ski date and check lift and parking information.', 'Return rental gear, then head to the Village for dinner and a stroll.']
  },
  {
    name: 'North shore picnic',
    intro: 'Pack lunch for a warm-weather half day. Follow a forest loop and explore the shore from east to west.',
    stops: ['Read the trail guide at the start of the loop.', 'Confirm the picnic area is open and bring a parking pass.', 'Enjoy the view across the bay from Fawnskin.']
  }
];

const campNotes = {
  family: 'Check availability for every night of your stay. Confirm tent or RV limits, utilities and seasonal access before booking.',
  group: 'Reserve the group site as a unit. Check minimum group size, vehicle limits and equipment rules for your dates.',
  private: 'The campground manages its own reservations. Check dates, vehicle or lodging type and fees on the operator’s site.',
  walk: 'First come, first served. Availability can only be confirmed on arrival. Check road access and seasonal closures before leaving.',
  yellow: 'Approximate location only. No reservations or online vacancy count. Check road closures, wildlife protections and fire restrictions before leaving. Use only an open site marked by a yellow post.'
};

const extras = {
  '码头房车营位': 'Marina RV sites',
  '票务说明': 'Ticket details',
  'Xola 官方船班日历': 'Xola sailing calendar',
  '预订停车': 'Reserve parking',
  '雪道与缆车': 'Trails and lifts',
  '实景摄像头': 'Live webcams',
  '夜场票': 'Night tickets',
  '观景缆车': 'Scenic Sky Chair',
  '山地车票': 'Bike park tickets',
  '林务局规定': 'Forest Service rules',
  '查电子日证适用区域': 'Check digital pass coverage',
  '海盗船船票': 'Pirate ship tickets',
  '营地官网': 'Campground website'
};

module.exports = { descriptions, tips, routes, campNotes, extras };
