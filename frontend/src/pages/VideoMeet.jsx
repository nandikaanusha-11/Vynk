import io from "socket.io-client";
import React,{ useRef, useState, useEffect } from 'react';
import { Button, TextField } from '@mui/material';
const server_url = "http://localhost:8000";

var connections={};

const peerConfigConnections={
    "iceServers":[
        {"urls":"stun:stun.l.google.com:19302"}
    ]
}

export default function VideoMeetComponent(){
    
    var socketRef=useRef();
    let socketIdRef=useRef();  //the socket we will use
    let localVideoRef=useRef(); //our video
    let [videoAvailable,setVideoAvailable]=useState(true);     //is all accessories required for connecting to video available           
    let [audioAvailable,setAudioAvailable]=useState(true);
    let[video,setVideo]=useState(); //video on off
    let[audio,setAudio]=useState();
    let[screen,setScreen]=useState(); //share screen on or off
    let[showModal,setShowModal]=useState(); //pop ups annd etc
    let[screenAvailable,setScreenAvailable]=useState(); //whether screen share is available or not
    let[messages,setMessages]=useState([]);
    let[message,setMessage]=useState("");
    let[newMessages,setNewMessages]=useState(0);
    let[askForUsername,setAskForUsername]=useState(true); //askForUsername-controls whether the lobby is displayed 
    let[username,setUsername]=useState(""); //stores the username given by the user
    const videoRef=useRef([]);
    let [videos,setVideos]=useState([]);

    
const getPermissions = async () => {
    console.log("getPermissions called");

    try {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        console.log("STREAM:", userMediaStream);
        console.log("VIDEO TRACKS:", userMediaStream.getVideoTracks());

        setVideoAvailable(true);
        setAudioAvailable(true);

        window.localStream = userMediaStream;

        if (localVideoRef.current) {
            localVideoRef.current.srcObject = userMediaStream;
        }

        if (navigator.mediaDevices.getDisplayMedia) {
            setScreenAvailable(true);
        } else {
            setScreenAvailable(false);
        }

    } catch (error) {
        console.error("Permission error:", error);
    }
};


const connect = () => {

    if (username.trim().length === 0) {
        alert("Please enter your username");
        return;
    }

    // Prevent duplicate connections
    if (socketRef.current) {
        return;
    }

    socketRef.current = io(server_url);

    socketRef.current.on("connect", () => {

        console.log("Socket connected!");
       

        socketIdRef.current = socketRef.current.id;

        console.log("My Socket ID:", socketIdRef.current);
       

        // Join the meeting room
        socketRef.current.emit("accept-call", window.location.pathname);

        setAskForUsername(false);
    });

    // Listen for participants
    socketRef.current.on("user-joined", (id, clients) => {
      
        console.error("USER JOINED:", id);
        console.error("ALL PARTICIPANTS:", clients);
    });

    socketRef.current.on("connect_error", (error) => {
        console.error("Connection failed:", error);
    });

};



    useEffect(()=>{
       getPermissions();
    },[])

    useEffect(() => {
    if (!askForUsername && localVideoRef.current && window.localStream) {
        localVideoRef.current.srcObject = window.localStream;
    }
  }, [askForUsername]);

    return(
        <div>
            {askForUsername == true ?
              <div>
                <h2>Enter into Lobby</h2>
                <TextField id="outlined-basic" label="username" value={username} onChange={e=>setUsername(e.target.value)} variant="outlined" />
                <Button variant="contained" onClick={connect}>Connect</Button>
                <div>
                    <video ref={localVideoRef}
                             autoPlay
                             playsInline
                             muted
                            style={{ width: "500px", height: "400px" }}/>
                 
                </div>
              </div>:<div>
                <h2>Welcome, {username}!</h2>
                <h3>Meeting Room</h3>

                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: "500px", height: "400px" }}
                />
              </div>    
            }
        </div>
    )
}