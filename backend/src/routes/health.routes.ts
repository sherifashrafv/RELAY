import { Request, Response, Router } from "express";


const router = Router();

router.get('/' , (_ , res:Response)=> {
    res.status(200).json({
        success: true,
        message : 'RELAY API IS RUNNING'
    })
})

export default router;