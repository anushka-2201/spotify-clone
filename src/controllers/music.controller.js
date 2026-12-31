const musicModel = require("../models/music.model");
const userModel = require("../models/user.model");
const albumModel = require("../models/album.model"); 
const jwt = require('jsonwebtoken');
const { uploadFile } = require("../services/storage.service");

async function createMusic(req, res) {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({messages:"Unauthorised"})
    }


    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if(decoded.role !== "artist") {
            return res.status(403).json({ message: "You dont have access to create music"})
        }
        const {title} = req.body;
        const file = req.file;

        const result = await uploadFile(file.buffer.toString('base64'))

        const music = await musicModel.create({
            uri: result.url,
            title,
            artist: decoded.id,
        })

        res.status(201).json({
            message: "Music created successfully",
            music: {
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist,
            }
        })
    }catch(err) {
        console.log(err);
        return res.status(401).json({ message: "Unauthorised"})
    }

}

async function createAlbum(req, res) {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({message: "Unauthorised"})
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(decoded.role !== "artist") {
            return res.status(403).json({ message: "You dont have access to create an album"});
        }

        const {title, musicIds} = req.body;

        const album = await albumModel.create({
            title,
            artist: decoded.id,
            musics: musicIds,
        })

        res.status(201).json({
            message: "Album created successfully",
            album: {
                id: album._id,
                title: album.title,
                artist: album.artist,
                music: album.musics,
                musics: album.musics,
            }
        })
    }catch(err) {
        console.log(err);

        return res.status(401).json({message: "Unauthorised"})
    }
}

async function getAllMusics( req, res ) {

    const musics = await musicModel.find().limit(10 ).populate("artist", "username email")

    res.status(200).json({
        message: "Musics fetched successfully",
        musics: musics,
    })
}

async function getAllAlbums(req, res) {

    const albums = await albumModel.find().select("title artist").populate("artist", "username email").populate()


    res.status(200).json({
        message: "Albums fetched successfully",
        albums: albums,
    })
}

async function getAlbumById(req, res) {
    
    const albumId = req.params.albumId;

    const album = await albumModel.findById(albumId).populate("artist", "username email").populate()

    return res.status(200).json({
        message: "Album fetched successfully",
        album: album,
    })
}
module.exports = { createMusic, createAlbum, getAllMusics, getAllAlbums, getAlbumById}