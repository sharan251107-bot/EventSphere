let events=[];
let registrations=[];

function showMessage(elementId,message,type="notice"){
const element=document.getElementById(elementId);
if(!element)return;
element.textContent=message;
element.className="notice "+type;
}

function updateDashboard(){
const attended=registrations.filter(person=>person.checkedIn).length;
document.getElementById("eventCount").textContent=events.length;
document.getElementById("dashEvents").textContent=events.length;
document.getElementById("dashRegistrations").textContent=registrations.length;
document.getElementById("dashAttendance").textContent=attended;
document.getElementById("dashPending").textContent=registrations.length-attended;
}

function showTables(){
updateDashboard();

const registrationRows=document.getElementById("registrationRows");
const attendanceRows=document.getElementById("attendanceRows");
const manageEventRows=document.getElementById("manageEventRows");

registrationRows.innerHTML=registrations.map(person=>`
<tr>
<td>${person.registrationId}</td>
<td>${person.name}</td>
<td>${person.email}</td>
<td>${person.phone}</td>
<td>${person.event?.title||"Event"}</td>
</tr>`).join("");

const checkedInPeople=registrations.filter(person=>person.checkedIn);
attendanceRows.innerHTML=checkedInPeople.map(person=>`
<tr>
<td>${person.registrationId}</td>
<td>${person.name}</td>
<td>${person.event?.title||"Event"}</td>
<td>${person.checkedInAt?new Date(person.checkedInAt).toLocaleString():"Checked in"}</td>
</tr>`).join("");

manageEventRows.innerHTML=events.map(event=>`
<tr>
<td>${event.title}</td>
<td>${new Date(event.date).toLocaleDateString()}</td>
<td>${event.venue||"Not specified"}</td>
<td>${event.capacity||0}</td>
<td>
<button class="btn edit edit-event" data-id="${event._id}">Edit</button>
<button class="btn delete delete-event" data-id="${event._id}">Delete</button>
</td>
</tr>`).join("");

if(events.length===0){
manageEventRows.innerHTML='<tr><td colspan="5">No events available.</td></tr>';
}
}

async function loadEvents(){
try{
const response=await fetch("/api/events");
if(!response.ok)throw new Error("Could not load events");
events=await response.json();

const select=document.getElementById("selectedEvent");
const eventList=document.getElementById("eventList");
select.innerHTML='<option value="">Choose an event</option>';
eventList.innerHTML="";

events.forEach(event=>{
const option=document.createElement("option");
option.value=event._id;
option.textContent=event.title;
select.appendChild(option);

const card=document.createElement("article");
card.className="event-card";

const image=document.createElement("img");
image.src=event.imageUrl||"https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80";
image.alt="Event";

const info=document.createElement("div");
info.className="event-info";

const tag=document.createElement("span");
tag.className="tag";
tag.textContent=event.category||"Event";

const title=document.createElement("h3");
title.textContent=event.title;

const date=document.createElement("p");
date.textContent="📅 "+new Date(event.date).toLocaleDateString();

const venue=document.createElement("p");
venue.textContent="📍 "+(event.venue||"Venue not specified");

const capacity=document.createElement("p");
capacity.textContent="👥 Capacity: "+(event.capacity||"Not specified");

const bottom=document.createElement("div");
bottom.className="event-bottom";

const price=document.createElement("span");
price.className="price";
price.textContent="Event";

const button=document.createElement("button");
button.className="btn choose-event";
button.textContent="Register";
button.dataset.eventId=event._id;

bottom.append(price,button);
info.append(tag,title,date,venue,capacity,bottom);
card.append(image,info);
eventList.appendChild(card);
});

if(events.length===0)eventList.innerHTML="<p>No events available yet.</p>";
showTables();

}catch(error){
console.error(error);
showMessage("createMessage",error.message,"error");
}
}

async function loadRegistrations(){
try{
const response=await fetch("/api/registrations");
if(!response.ok)throw new Error("Could not load registrations");
registrations=await response.json();
showTables();
}catch(error){
console.error(error);
}
}

// Register button on event cards
document.getElementById("eventList").addEventListener("click",function(event){
const button=event.target.closest(".choose-event");
if(!button)return;
document.getElementById("selectedEvent").value=button.dataset.eventId;
document.getElementById("register").scrollIntoView({behavior:"smooth"});
});

// Participant registration
document.getElementById("registrationForm").addEventListener("submit",async function(event){
event.preventDefault();

const person={
name:document.getElementById("fullName").value.trim(),
email:document.getElementById("email").value.trim(),
phone:document.getElementById("phone").value.trim(),
event:document.getElementById("selectedEvent").value
};

try{
const response=await fetch("/api/registrations",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify(person)
});
const result=await response.json();
if(!response.ok)throw new Error(result.message||"Registration failed");

const registration=result.registration;
showMessage("registrationMessage","Registration completed successfully!","success");

document.getElementById("registrationPass").innerHTML=`
<div class="pass">
<h2>EventSphere Entry Pass</h2>
<p>Registration ID</p>
<h1>${registration.registrationId}</h1>
<p><b>${registration.name}</b></p>
<p>${person.email}</p>
<div id="passQRCode" style="display:flex;justify-content:center;margin:18px auto;"></div>
<p class="small">Show this QR code at event check-in.</p>
</div>`;

if(typeof QRCode!=="undefined"){
new QRCode(document.getElementById("passQRCode"),{
text:registration.registrationId,width:150,height:150
});
}
this.reset();
await loadRegistrations();
}catch(error){
showMessage("registrationMessage",error.message,"error");
}
});

// Demo organiser login
document.getElementById("loginForm").addEventListener("submit",function(event){
event.preventDefault();
const email=document.getElementById("loginEmail").value.trim();
const password=document.getElementById("loginPassword").value;
if(email==="organiser@example.com"&&password==="1234"){
showMessage("loginMessage","Login successful!","success");
}else{
showMessage("loginMessage","Incorrect login details.","error");
}
});

// Create event
document.getElementById("createEventForm").addEventListener("submit",async function(event){
event.preventDefault();

const newEvent={
title:document.getElementById("newTitle").value.trim(),
date:document.getElementById("newDate").value,
venue:document.getElementById("newVenue").value.trim(),
capacity:Number(document.getElementById("newCapacity").value),
description:document.getElementById("newDescription").value.trim()
};

try{
const response=await fetch("/api/events",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify(newEvent)
});
const result=await response.json();
if(!response.ok)throw new Error(result.message||"Event creation failed");
showMessage("createMessage","Event created successfully!","success");
this.reset();
await loadEvents();
}catch(error){
showMessage("createMessage",error.message,"error");
}
});

// EDIT EVENT: Fill form when Edit button is clicked
document.getElementById("manageEventRows").addEventListener("click",function(event){
const editButton=event.target.closest(".edit-event");
const deleteButton=event.target.closest(".delete-event");

if(editButton){
const selectedEvent=events.find(item=>item._id===editButton.dataset.id);
if(!selectedEvent)return;

document.getElementById("editEventId").value=selectedEvent._id;
document.getElementById("editTitle").value=selectedEvent.title||"";
document.getElementById("editDate").value=String(selectedEvent.date).slice(0,10);
document.getElementById("editVenue").value=selectedEvent.venue||"";
document.getElementById("editCapacity").value=selectedEvent.capacity||1;
document.getElementById("editDescription").value=selectedEvent.description||"";

document.getElementById("editMessage").textContent="";
document.getElementById("editEventPanel").classList.remove("hidden");
document.getElementById("editEventPanel").scrollIntoView({behavior:"smooth",block:"center"});
}

if(deleteButton){
deleteEvent(deleteButton.dataset.id);
}
});

// UPDATE EVENT in MongoDB
document.getElementById("editEventForm").addEventListener("submit",async function(event){
event.preventDefault();

const id=document.getElementById("editEventId").value;

const updatedEvent={
title:document.getElementById("editTitle").value.trim(),
date:document.getElementById("editDate").value,
venue:document.getElementById("editVenue").value.trim(),
capacity:Number(document.getElementById("editCapacity").value),
description:document.getElementById("editDescription").value.trim()
};

try{
const response=await fetch("/api/events/"+id,{
method:"PUT",
headers:{"Content-Type":"application/json"},
body:JSON.stringify(updatedEvent)
});

const result=await response.json();
if(!response.ok)throw new Error(result.message||"Could not update event");

showMessage("editMessage","Event updated successfully!","success");
await loadEvents();

document.getElementById("editEventPanel").classList.add("hidden");
this.reset();

}catch(error){
showMessage("editMessage",error.message,"error");
}
});

// DELETE EVENT from MongoDB
async function deleteEvent(id){
const selectedEvent=events.find(item=>item._id===id);
if(!selectedEvent)return;

if(!confirm("Are you sure you want to delete "+selectedEvent.title+"?"))return;

try{
const response=await fetch("/api/events/"+id,{method:"DELETE"});
const result=await response.json();
if(!response.ok)throw new Error(result.message||"Could not delete event");

alert("Event deleted successfully!");
document.getElementById("editEventPanel").classList.add("hidden");
await loadEvents();
await loadRegistrations();
}catch(error){
alert(error.message);
}
}

// Cancel edit
document.getElementById("cancelEdit").addEventListener("click",function(){
document.getElementById("editEventForm").reset();
document.getElementById("editEventPanel").classList.add("hidden");
});

// Attendance check-in
document.getElementById("checkinForm").addEventListener("submit",async function(event){
event.preventDefault();
const registrationId=document.getElementById("checkinId").value.trim();

try{
const response=await fetch("/api/checkin",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({registrationId})
});
const result=await response.json();
if(!response.ok)throw new Error(result.message||"Check-in failed");

showMessage("checkinMessage","Attendance marked successfully!","success");
await loadRegistrations();
this.reset();
}catch(error){
showMessage("checkinMessage",error.message,"error");
}
});

// Verify registration pass
document.getElementById("verifyForm").addEventListener("submit",function(event){
event.preventDefault();
const id=document.getElementById("verifyId").value.trim();
const person=registrations.find(item=>item.registrationId===id);

if(person){
showMessage("verifyMessage","Valid pass! Name: "+person.name+" | Event: "+(person.event?.title||"Event"),"success");
}else{
showMessage("verifyMessage","Invalid registration ID.","error");
}
});

// CSV download
function downloadCSV(fileName,rows){
const csv=rows.map(row=>row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(",")).join("\n");
const file=new Blob([csv],{type:"text/csv;charset=utf-8;"});
const url=URL.createObjectURL(file);
const link=document.createElement("a");
link.href=url;
link.download=fileName;
document.body.appendChild(link);
link.click();
link.remove();
URL.revokeObjectURL(url);
}

document.getElementById("exportRegistrations").addEventListener("click",function(){
const rows=[["Registration ID","Name","Email","Phone","Event"]];
registrations.forEach(person=>{
rows.push([person.registrationId,person.name,person.email,person.phone,person.event?.title||"Event"]);
});
downloadCSV("EventSphere-Registrations.csv",rows);
});

document.getElementById("exportAttendance").addEventListener("click",function(){
const rows=[["Registration ID","Name","Event","Check-in Time"]];
registrations.filter(person=>person.checkedIn).forEach(person=>{
rows.push([person.registrationId,person.name,person.event?.title||"Event",person.checkedInAt?new Date(person.checkedInAt).toLocaleString():"Checked in"]);
});
downloadCSV("EventSphere-Attendance.csv",rows);
});

// Start application
async function startApp(){
await loadEvents();
await loadRegistrations();
}
startApp();