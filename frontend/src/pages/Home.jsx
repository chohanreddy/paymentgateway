import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEFAULT_EVENT_IMAGE } from "../data/events";
import { DEFAULT_VENUE_IMAGE, venues } from "../data/venues";
import { getEvents } from "../services/eventService";
import { formatCurrency, formatDate } from "../utils/formatters";

const featuredVenues = venues.slice(0, 3);

function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [eventsError, setEventsError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [locationText, setLocationText] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const featuredEvents = events.slice(0, 3);
  const categories = [...new Set(events.map((event) => event.category))];

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((requestError) => {
        setEventsError(
          requestError.response?.data?.message ||
            "Published events could not be loaded.",
        );
      });
  }, []);

  const searchEvents = () => {
    const searchParams = new URLSearchParams();
    if (searchText.trim()) searchParams.set("q", searchText.trim());
    if (locationText.trim()) searchParams.set("location", locationText.trim());
    if (category) searchParams.set("category", category);
    if (date) searchParams.set("date", date);
    const query = searchParams.toString();
    navigate(query ? `/events?${query}` : "/events");
  };

  return (
    <>
      <main>
        <section
          className="relative overflow-hidden bg-[#101827] px-6 lg:px-12 pt-20 pb-28"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(16, 24, 39, .96), rgba(16, 24, 39, .72)), url('https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=2000&q=85')",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-700 rounded-full blur-3xl opacity-30" />
          <div className="absolute top-40 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-20" />

          <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-violet-200 ring-1 ring-white/15 font-semibold text-sm mb-6">
                <span className="material-symbols-outlined text-base">bolt</span>
                PARIS, FRANCE · EUROPE/PARIS
              </p>

              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-white">
                Your next Paris story starts here.
              </h1>

              <p className="mt-6 text-lg text-slate-300 max-w-xl leading-relaxed">
                Find the little concert, long dinner, or big idea that makes
                your time in the city unforgettable.
              </p>

              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  to="/events"
                  className="px-7 py-4 rounded-2xl bg-indigo-300 text-slate-950 font-bold shadow-lg shadow-slate-950/30 hover:bg-indigo-200 transition"
                >
                  Explore Events
                </Link>

                <Link
                  to="/venues"
                  className="px-7 py-4 rounded-2xl bg-white/10 text-white border border-white/20 font-bold hover:bg-white/15 transition"
                >
                  Find a Venue
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl bg-white border border-slate-200 shadow-2xl p-5">
                <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-cyan-50 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-sm text-slate-500">Dashboard Preview</p>
                      <h3 className="text-xl font-bold text-slate-900">
                        A little Paris inspiration
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white flex items-center justify-center">
                      <span className="material-symbols-outlined">event</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                      <p className="text-sm text-slate-500">Curated events</p>
                      <p className="text-3xl font-extrabold text-purple-700">
                        {events.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                      <p className="text-sm text-slate-500">Paris venues</p>
                      <p className="text-3xl font-extrabold text-indigo-700">
                        {venues.length}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <p className="font-bold">Coming up in Paris</p>
                      <span className="text-sm text-purple-700 font-semibold">
                        View all
                      </span>
                    </div>

                    {featuredEvents.length === 0 && (
                      <p className="border-t border-slate-100 py-4 text-sm text-slate-500">
                        {eventsError || "New Paris events are coming soon."}
                      </p>
                    )}
                    {featuredEvents.map((event) => (
                        <div
                          key={event.id}
                          className="flex items-center justify-between py-3 border-t border-slate-100"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                              <span className="material-symbols-outlined text-lg">
                                confirmation_number
                              </span>
                            </div>
                            <span className="font-semibold text-slate-700">
                              {event.title}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500 font-semibold">
                            {formatDate(event.date)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-8 -left-6 bg-white/80 backdrop-blur-md border border-white shadow-xl rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center">
                  <span className="material-symbols-outlined">
                    confirmation_number
                  </span>
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-semibold">
                    Paris, your way
                  </p>
                  <p className="text-2xl font-extrabold text-purple-700">
                    {events.length} curated events
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 max-w-6xl mx-auto px-6 -mt-14">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-5 grid md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">
                Event
              </label>
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="What are you in the mood for?"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">
                Neighbourhood
              </label>
              <input
                value={locationText}
                onChange={(event) => setLocationText(event.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="e.g. Le Marais"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">All experiences</option>
                {categories.map((eventCategory) => (
                  <option key={eventCategory} value={eventCategory}>
                    {eventCategory}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            <button
              onClick={searchEvents}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-500 text-white font-bold shadow-md"
            >
              Explore Paris
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-950">
                Featured Events
              </h2>
              <p className="text-slate-500 mt-2">
                Small moments, great stories, all around the city.
              </p>
            </div>
            <Link to="/events" className="text-purple-700 font-bold">
              See All Events →
            </Link>
          </div>

          {eventsError && (
            <p role="alert" className="mb-5 text-red-700">
              {eventsError}
            </p>
          )}
          {featuredEvents.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
              No published events yet. Explore the calendar again soon.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch auto-rows-fr">
            {featuredEvents.map((event) => (
              <div
                key={event.title}
                className="h-full flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition"
              >
                <img
                  src={event.image || DEFAULT_EVENT_IMAGE}
                  alt={event.title}
                  className="h-52 w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = DEFAULT_EVENT_IMAGE;
                  }}
                />

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-center mb-4">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">
                      {event.category}
                    </span>
                    <span className="text-purple-700 font-extrabold">
                      {event.price === 0
                        ? "Free"
                        : formatCurrency(event.price)}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-950 mb-3">
                    {event.title}
                  </h3>

                  <div className="space-y-2 text-sm text-slate-500 mb-5">
                    <p>📅 {formatDate(event.date)}</p>
                    <p>📍 {event.location}</p>
                  </div>

                  <div className="mt-auto">
                    <Link
                      to={`/events/${event.id}`}
                      className="block text-center w-full py-3 rounded-xl border border-purple-700 text-purple-700 font-bold hover:bg-purple-700 hover:text-white transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <h2 className="text-3xl font-extrabold text-slate-950">
            Popular Venues
          </h2>

          <p className="text-slate-500 mt-2 mb-10">
            Characterful spaces for your next Paris gathering.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch auto-rows-fr">
            {featuredVenues.map((venue) => (
              <div
                key={venue.id}
                className="h-full flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-md"
              >
                <div className="relative shrink-0">
                  <img
                    src={venue.image || DEFAULT_VENUE_IMAGE}
                    alt={venue.name}
                    className="h-56 w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = DEFAULT_VENUE_IMAGE;
                    }}
                  />

                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-sm font-bold">
                    ⭐ {venue.rating}
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-slate-950 mb-3">
                    {venue.name}
                  </h3>

                  <div className="space-y-2 text-sm text-slate-500">
                    <p>👥 Up to {venue.capacity} guests</p>
                    <p>💶 From {formatCurrency(venue.pricePerDay)} / day</p>
                  </div>

                  <Link
                    to={`/venues/${venue.id}`}
                    className="block text-center w-full mt-auto py-3 rounded-xl bg-purple-700 text-white font-bold hover:bg-purple-800 transition"
                  >
                    View Venue
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
        <section className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
          <h2 className="text-3xl font-extrabold text-center mb-14">
            How EventHive Works
          </h2>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              ["explore", "Discover Events", "Find events tailored to your interests."],
              ["local_activity", "Book Tickets", "Secure your spot in seconds."],
              ["verified_user", "Attend & Review", "Enjoy events and share your experience."],
            ].map(([icon, title, text]) => (
              <div key={title} className="text-center">
                <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-700 mx-auto flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-4xl">
                    {icon}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2">{title}</h3>
                <p className="text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="cityStats" className="bg-purple-700 text-white py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-5xl font-extrabold">{events.length}</p>
              <p className="mt-2 opacity-80 font-semibold">Curated events</p>
            </div>
            <div>
              <p className="text-5xl font-extrabold">{venues.length}</p>
              <p className="mt-2 opacity-80 font-semibold">Paris venues</p>
            </div>
            <div>
              <p className="text-5xl font-extrabold">
                {formatCurrency(0.1)}
              </p>
              <p className="mt-2 opacity-80 font-semibold">
                Every event ticket
              </p>
            </div>
            <div>
              <p className="text-5xl font-extrabold">20</p>
              <p className="mt-2 opacity-80 font-semibold">Paris arrondissements</p>
            </div>
          </div>
        </section>
      </main>

             <section id="about" className="bg-white py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="inline-flex px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-bold mb-5">
                  A local guide to EventHive Paris
                </p>

                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-950 leading-tight">
                  Find your own way through Paris
                </h2>

                <p className="text-slate-600 mt-6 leading-relaxed text-lg">
                  EventHive Paris brings the city closer through independent events,
                  memorable venues, and neighbourhood experiences worth making time for.
                  Discover something new, then book your place with prices shown in euros.
                </p>

                <p className="text-slate-600 mt-4 leading-relaxed text-lg">
                  From a small room in Le Marais to a big night in La Villette, browse
                  handpicked experiences across Paris and its arrondissements.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 mt-8">
                  <div className="bg-[#f7f5ef] border border-slate-200 rounded-2xl p-5">
                    <h3 className="font-extrabold text-slate-950 mb-2">
                      Straightforward booking
                    </h3>
                    <p className="text-slate-500 text-sm">
                      See the full ticket price in euros before you continue.
                    </p>
                  </div>

                  <div className="bg-[#f7f5ef] border border-slate-200 rounded-2xl p-5">
                    <h3 className="font-extrabold text-slate-950 mb-2">
                      Made for the city
                    </h3>
                    <p className="text-slate-500 text-sm">
                      Explore independent events and spaces across Paris.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-cyan-50 rounded-3xl border border-slate-200 p-8 shadow-xl">
                <h3 className="text-2xl font-extrabold text-slate-950 mb-6">
                  Your Paris, your pace
                </h3>

                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-5 border border-slate-200">
                    <h4 className="font-bold text-purple-700">Find a new favourite</h4>
                    <p className="text-slate-500 text-sm mt-1">
                      Browse concerts, food events, workshops, and local gatherings.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-slate-200">
                    <h4 className="font-bold text-purple-700">Explore neighbourhoods</h4>
                    <p className="text-slate-500 text-sm mt-1">
                      Find events and venues from Le Marais to Montmartre.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-slate-200">
                    <h4 className="font-bold text-purple-700">Know the details</h4>
                    <p className="text-slate-500 text-sm mt-1">
                      Check location, capacity, event time, and euro prices at a glance.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-slate-200">
                    <h4 className="font-bold text-purple-700">Enjoy the moment</h4>
                    <p className="text-slate-500 text-sm mt-1">
                      Book your place and make a little more room for Paris.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section> 

          <section id="contact" className="bg-[#f7f5ef] py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <p className="inline-flex px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-bold mb-5">
                  Contact Us
                </p>

                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-950">
                  Get in Touch with EventHive
                </h2>

                <p className="text-slate-600 mt-5 text-lg">
                  Have a question about events, venues, bookings, or platform access?
                  Contact our support team.
                </p>
              </div>

              <div className="grid lg:grid-cols-3 gap-7">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-7">
                  <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-5">
                    <span className="material-symbols-outlined">mail</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-950 mb-2">
                    Email Support
                  </h3>
                  <p className="text-slate-500">support@eventhive.io</p>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-7">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center mb-5">
                    <span className="material-symbols-outlined">schedule</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-950 mb-2">
                    Paris time
                  </h3>
                  <p className="text-slate-500">Europe/Paris</p>
                  <p className="text-slate-500">CET / CEST</p>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-7">
                  <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-5">
                    <span className="material-symbols-outlined">location_on</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-950 mb-2">
                    City focus
                  </h3>
                  <p className="text-slate-500">Paris, France</p>
                  <p className="text-slate-500">Across 20 arrondissements</p>
                </div>
              </div>

              <div className="mt-10 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 grid lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-950 mb-3">
                    Send a Message
                  </h3>
                  <p className="text-slate-500">
                    Fill this form and our team will contact you soon.
                  </p>
                </div>

                <form className="space-y-4">
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-purple-500"
                  />

                  <input
                    type="email"
                    placeholder="Your email"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-purple-500"
                  />

                  <textarea
                    rows="4"
                    placeholder="Your message"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-purple-500"
                  />

                  <button
                    type="button"
                    className="px-7 py-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-500 text-white font-bold shadow-md"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </section>

      <footer id="contact" className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-14 grid md:grid-cols-4 gap-10">
          <div>
            <h3 className="text-2xl font-extrabold text-purple-700">
              EventHive
            </h3>
            <p className="text-slate-500 mt-4">
              Find your next favourite moment in Paris, from a neighbourhood
              atelier to a night by the Seine.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-slate-500">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>FAQ</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Services</h4>
            <ul className="space-y-2 text-slate-500">
              <li>Event Listing</li>
              <li>Venue Booking</li>
              <li>Ticketing</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Contact Us</h4>
            <p className="text-slate-500">support@eventhive.io</p>
            <p className="text-slate-500">Paris, France · Europe/Paris</p>
          </div>
        </div>

        <div className="text-center text-sm text-slate-500 py-5 border-t border-slate-200">
          © 2026 EventHive. All rights reserved.
        </div>
      </footer>
    </>
  );
}

export default Home;
